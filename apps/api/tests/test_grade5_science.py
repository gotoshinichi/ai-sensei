import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pydantic import ValidationError
from unittest.mock import patch
from types import SimpleNamespace
from fastapi import HTTPException
from app.api import teacher
from app.api.teacher import ScopeRequest
from app.ai.grade5_science import GRADE5_SCIENCE_TOPICS, grade5_science_course, build_grade5_science_instructions

ROOT = Path(__file__).resolve().parents[3]

class Grade5ScienceTests(unittest.TestCase):
    def test_scopes_and_private_fields(self):
        scope_ids = set()
        for topic in GRADE5_SCIENCE_TOPICS:
            course = grade5_science_course(topic)
            for unit in range(len(course['units']) + 1):
                scope = ScopeRequest(grade_id='grade5', subject_id='science', topic=topic, unit=unit)
                self.assertEqual(scope.scope()[:3], ('grade5', 'science', topic))
                self.assertEqual(scope.scope()[-1], course['units'][unit-1]['id'] if unit else 'introduction')
                self.assertNotIn(scope.legacy_unit(), scope_ids)
                scope_ids.add(scope.legacy_unit())
                self.assertIn(course['title'], scope.public_search_query())
                for stage in ('overview', 'reading', 'reference', 'assessment'):
                    text = build_grade5_science_instructions(topic, unit, stage)
                    for field in ('"questions"', '"answer"', '"writing"', '"writingTasks"', '"rubric"', '"checks"', '"example"'):
                        self.assertNotIn(field, text)
                    self.assertIn('furtherReading', text)
            for wrong in ({'grade_id':'grade6'}, {'subject_id':'math'}, {'unit':5}, {'topic':'g5-science-unknown'}):
                with self.assertRaises(ValidationError):
                    ScopeRequest(**({'grade_id':'grade5','subject_id':'science','topic':topic,'unit':1}|wrong))
        with self.assertRaises(ValueError): grade5_science_course('../../secret')
        with self.assertRaises(ValueError): build_grade5_science_instructions('g5-science-dissolving', 5, 'reading')

    def test_questions_and_review_links(self):
        ids = set()
        for topic in GRADE5_SCIENCE_TOPICS:
            c = grade5_science_course(topic)
            self.assertEqual(c['lessonFormat'], ['reading','reference','assessment'])
            self.assertEqual(c['grade'],5)
            self.assertEqual(len(c['units']),4)
            for u in c['units']:
                self.assertGreaterEqual(len(u['furtherReading']['sections']),3)
                self.assertTrue(all(len(s['text'])>70 and s.get('conclusion') and ('？' in s['title']) for s in u['furtherReading']['sections']),u['id'])
                for q in u['questions']:
                    self.assertNotIn(q['id'], ids); ids.add(q['id'])
                    self.assertEqual(len(q['choices']), len(set(q['choices'])))
                    self.assertTrue(0 <= q['answer'] < len(q['choices']))
                    self.assertTrue(q['explanation'])
        banks = [json.loads((ROOT/f'content/reviews/{name}.json').read_text(encoding='utf-8')) for name in ('science-grade5','science-grade5-B','science-grade5-C')]
        self.assertEqual([len(b['questions']) for b in banks],[30,40,30])
        bank = {'questions': [q for b in banks for q in b['questions']]}
        for q in bank['questions']:
            c = grade5_science_course(q['topic'])
            self.assertEqual(q['unitId'],c['units'][q['unit']-1]['id'])
            self.assertEqual(q['slug'],c['slug'])
            self.assertNotIn(q['id'], ids); ids.add(q['id'])
            self.assertEqual(len(q['choices']), len(set(q['choices'])))
            self.assertTrue(0 <= q['answer'] < len(q['choices']))

class ScienceWritingTests(unittest.TestCase):
    def test_final_questions_and_server_feedback(self):
        for topic in GRADE5_SCIENCE_TOPICS:
            c = grade5_science_course(topic)
            self.assertTrue(all(not u['writingTasks'] for u in c['units'][:-1]))
            task = c['units'][-1]['writingTasks'][0]
            self.assertIn(c['introduction']['question'], task['prompt'])
            self.assertNotIn('rubric', task)
            body = teacher.WritingSubmission(grade_id='grade5', subject_id='science', topic=topic, unit=4, task_id=task['id'], text='条件をそろえて調べました。')
            teacher.calls.clear()
            with patch.object(teacher, 'settings', SimpleNamespace(mode='openai', api_key='test')), patch.object(teacher, 'generate', return_value='理由を説明した添削') as generate:
                self.assertEqual(teacher.writing_feedback(body)['feedback'], '理由を説明した添削')
            instructions, history, text = generate.call_args.args
            self.assertIn('小学5年生の理科', instructions)
            self.assertIn(c['introduction']['question'], instructions)
            self.assertIn('rubric', instructions)
            self.assertIn('理由も順に説明', instructions)
            self.assertEqual(history, [])
            self.assertEqual(text, body.text)
            for changes in ({'grade_id':'grade6'}, {'subject_id':'math'}, {'unit':5}, {'topic':'g5-science-unknown'}, {'rubric':{}}):
                with self.assertRaises(ValidationError): teacher.WritingSubmission(**(body.model_dump() | changes))
            for changes in ({'unit':1}, {'task_id':'unknown'}):
                with self.assertRaises(HTTPException) as error: teacher.writing_feedback(teacher.WritingSubmission(**(body.model_dump() | changes)))
                self.assertEqual(error.exception.status_code, 422)

if __name__ == '__main__': unittest.main()
