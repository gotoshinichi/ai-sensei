import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pydantic import ValidationError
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
                    for field in ('"questions"', '"answer"', '"writing"', '"checks"', '"example"'):
                        self.assertNotIn(field, text)
                    self.assertIn('furtherReading', text)
            for wrong in ({'grade_id':'grade6'}, {'subject_id':'math'}, {'unit':5}, {'topic':'g5-science-fish'}):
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
                self.assertEqual(len(u['furtherReading']['sections']),3)
                self.assertTrue(all(len(s['text'])>70 for s in u['furtherReading']['sections']))
                for q in u['questions']:
                    self.assertNotIn(q['id'], ids); ids.add(q['id'])
                    self.assertEqual(len(q['choices']), len(set(q['choices'])))
                    self.assertTrue(0 <= q['answer'] < len(q['choices']))
                    self.assertTrue(q['explanation'])
        bank = json.loads((ROOT/'content/reviews/science-grade5.json').read_text(encoding='utf-8'))
        self.assertEqual(len(bank['questions']),30)
        for q in bank['questions']:
            c = grade5_science_course(q['topic'])
            self.assertEqual(q['unitId'],c['units'][q['unit']-1]['id'])
            self.assertEqual(q['slug'],c['slug'])
            self.assertNotIn(q['id'], ids); ids.add(q['id'])
            self.assertEqual(len(q['choices']), len(set(q['choices'])))
            self.assertTrue(0 <= q['answer'] < len(q['choices']))

if __name__ == '__main__': unittest.main()
