from pathlib import Path
import sys
import json
from collections import Counter
import unittest
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi import HTTPException
from pydantic import ValidationError
from app.ai.context import science_course_context, build_science_instructions
from app.api.teacher import ScopeRequest, Question
from app.repositories.conversations import ConversationStore


class ScienceTests(unittest.TestCase):
    def test_integrated_reading_and_reference_stage(self):
        for topic in ('combustion', 'solutions', 'lever', 'electricity', 'plants', 'body', 'ecosystem', 'nature', 'earth', 'moon'):
            course = science_course_context(topic)
            self.assertEqual(course['lessonFormat']['steps'], ['読んでみよう', 'より深く学ぼう', '練習問題'])
            for n, unit in enumerate(course['units'], 1):
                reading = unit['furtherReading']
                self.assertGreaterEqual(len(reading['sections']), 2)
                self.assertTrue(all(len(s['text']) >= 70 for s in reading['sections']))
                Question(subject_id='science', topic=topic, unit=n, stage='reference', message='参考を説明してください')
                instructions = build_science_instructions(n, 'reference', topic)
                self.assertIn(reading['title'], instructions)
                self.assertNotIn('"questions"', instructions)


    def test_review_bank_scope_and_answers(self):
        bank = json.loads((Path(__file__).resolve().parents[3] / 'content/reviews/science-grade6.json').read_text(encoding='utf-8'))
        self.assertEqual(bank['subject'], 'science')
        questions = bank['domains'][0]['questions']
        self.assertEqual(len(questions), 40)
        self.assertEqual(len({q['id'] for q in questions}), 40)
        self.assertEqual(Counter(q['topic'] for q in questions), dict.fromkeys(['combustion', 'solutions', 'lever', 'electricity'], 10))
        for q in questions:
            course = science_course_context(q['topic'])
            self.assertEqual(course['domain'], 'A 物質とエネルギー')
            self.assertEqual(q['category'], course['title'])
            scope = ScopeRequest(subject_id='science', topic=q['topic'], unit=q['unit'])
            self.assertEqual(scope.scope()[-1], course['units'][q['unit']-1]['id'])
            self.assertEqual(len(set(q['options'])), 4)
            self.assertEqual(q['options'].count(q['answer']), 1)
            self.assertTrue(q['explanation'])
            self.assertNotIn(q['id'], build_science_instructions(q['unit'], 'assessment', q['topic']))


    def test_life_catalog_scope_and_question_boundary(self):
        for offset,topic in enumerate(('plants','body','ecosystem','nature')):
            course=science_course_context(topic)
            self.assertEqual(course['domain'],'B 生命')
            self.assertEqual(len(course['units']),4)
            self.assertEqual(len({u['id'] for u in course['units']}),4)
            for number,unit in enumerate(course['units'],1):
                scope=ScopeRequest(subject_id='science',topic=topic,unit=number)
                self.assertEqual(scope.scope()[-1],unit['id'])
                self.assertEqual(scope.legacy_unit(),2000+offset*100+number)
                instructions=build_science_instructions(number,'reference',topic)
                self.assertIn(unit['activity']['task'],instructions)
                self.assertNotIn('"questions"',instructions)
                self.assertNotIn('"answer"',instructions)
                self.assertEqual(len(unit['questions']),4)
                for q in unit['questions']:
                    self.assertEqual(len(set(q['choices'])),4)
                    self.assertIn(q['answer'],range(4))
                    self.assertTrue(q['explanation'])
            for changes in ({'unit':5},{'subject_id':'math'},{'grade_id':'grade5'}):
                with self.assertRaises(ValidationError):
                    ScopeRequest(**({'subject_id':'science','topic':topic,'unit':1}|changes))


    def test_earth_space_scope_and_review(self):
        for offset,topic in enumerate(('earth','moon')):
            course=science_course_context(topic)
            self.assertEqual(course['domain'],'C 地球と宇宙')
            self.assertEqual(len(course['units']),4 if topic=='earth' else 3)
            for n,unit in enumerate(course['units'],1):
                scope=ScopeRequest(subject_id='science',topic=topic,unit=n)
                self.assertEqual(scope.legacy_unit(),2400+offset*100+(4 if topic=='moon' and n==3 else n))
                self.assertEqual(scope.scope()[-1],unit['id'])
                self.assertIn(unit['paragraphs'][0],build_science_instructions(n,'reference',topic))
                self.assertNotIn('"questions"',build_science_instructions(n,'assessment',topic))
                self.assertEqual(len(unit['questions']),8 if topic=='moon' and n==2 else 4)
                for q in unit['questions']:
                    self.assertEqual(len(set(q['choices'])),4)
                    self.assertIn(q['answer'],range(4))
            for changes in ({'unit':len(course['units'])+1},{'subject_id':'math'},{'grade_id':'grade5'}):
                with self.assertRaises(ValidationError):
                    ScopeRequest(**({'subject_id':'science','topic':topic,'unit':1}|changes))
        bank=json.loads((Path(__file__).resolve().parents[3]/'content/reviews/science-grade6.json').read_text(encoding='utf-8'))
        domain=next(d for d in bank['domains'] if d['id']=='C')
        self.assertEqual(Counter(q['topic'] for q in domain['questions']),{'earth':10,'moon':10})
        for q in domain['questions']:
            self.assertEqual(len(set(q['options'])),4)
            self.assertEqual(q['options'].count(q['answer']),1)
            self.assertNotIn(q['prompt'],build_science_instructions(q['unit'],'assessment',q['topic']))
            self.assertEqual(ScopeRequest(subject_id='science',topic=q['topic'],unit=q['unit']).scope()[-1],science_course_context(q['topic'])['units'][q['unit']-1]['id'])

    def test_life_review_bank(self):
        bank=json.loads((Path(__file__).resolve().parents[3]/'content/reviews/science-grade6.json').read_text(encoding='utf-8'))
        domain=next(d for d in bank['domains'] if d['id']=='B')
        self.assertEqual(len(domain['questions']),40)
        self.assertEqual(Counter(q['topic'] for q in domain['questions']),dict.fromkeys(['plants','body','ecosystem','nature'],10))
        self.assertEqual(len({q['id'] for d in bank['domains'] for q in d['questions']}),100)
        for q in domain['questions']:
            scope=ScopeRequest(subject_id='science',topic=q['topic'],unit=q['unit'])
            self.assertEqual(scope.scope()[-1],science_course_context(q['topic'])['units'][q['unit']-1]['id'])
            self.assertEqual(q['options'].count(q['answer']),1)
            self.assertEqual(len(set(q['options'])),4)
            self.assertNotIn(q['prompt'],build_science_instructions(q['unit'],'assessment',q['topic']))

    def test_solutions_catalog_and_public_context(self):
        course = science_course_context('solutions')
        self.assertEqual(len({u['id'] for u in course['units']}), 6)
        self.assertEqual(course['units'][-1]['id'], 'identify')
        self.assertEqual(course['units'][4]['id'], 'compare-changes')
        self.assertNotIn('new-substance', [u['id'] for u in course['units']])
        for evidence in course['evidence']:
            self.assertEqual(set(evidence['results']), {m['id'] for m in course['evidenceMethods']})
        for unit in range(7):
            request = ScopeRequest(subject_id='science', topic='solutions', unit=unit)
            self.assertEqual(request.scope()[:4], ('grade6', 'science', 'solutions', 'v1'))
            instructions = build_science_instructions(unit, 'assessment', 'solutions')
            self.assertIn('水よう液の性質', instructions)
            self.assertNotIn('"questions"', instructions)
            self.assertNotIn('"answer"', instructions)
            self.assertNotIn('"example"', instructions)
            self.assertNotIn('"sampleId"', instructions)
            self.assertNotIn('science-grade6-combustion', instructions)
        for changes in ({'unit':7}, {'subject_id':'math'}, {'grade_id':'grade5'}, {'topic':'unpublished'}):
            with self.assertRaises(ValidationError):
                ScopeRequest(**({'subject_id':'science','topic':'solutions','unit':1} | changes))
        for unit in course['units']:
            self.assertEqual(len(unit['questions']), 4)
            for question in unit['questions']:
                self.assertEqual(len(set(question['choices'])), 4)
                self.assertIn(question['answer'], range(4))

    def test_lever_scope_and_content(self):
        course = science_course_context('lever')
        self.assertEqual([u['id'] for u in course['units']], ['points', 'balance', 'tools', 'explain'])
        for unit,stable,legacy in [(2,'balance',1803),(3,'tools',1804),(4,'explain',1805)]:
            scope = ScopeRequest(subject_id='science',topic='lever',unit=unit)
            self.assertEqual(scope.scope()[-1], stable)
            self.assertEqual(scope.legacy_unit(), legacy)
        self.assertEqual(len(course['units']), 4)
        for unit in range(5):
            scope = ScopeRequest(subject_id='science', topic='lever', unit=unit)
            self.assertEqual(scope.scope()[2], 'lever')
            self.assertNotIn('"questions"', build_science_instructions(unit, 'assessment', 'lever'))
        with self.assertRaises(ValidationError):
            ScopeRequest(subject_id='science', topic='lever', unit=5)
        for unit in course['units']:
            self.assertEqual(len(unit['questions']), 8 if unit['id'] == 'balance' else 4)
            for q in unit['questions']:
                self.assertEqual(len(set(q['choices'])), 4)
                self.assertIn(q['answer'], range(4))

    def test_electricity_scope_content_and_answer_boundary(self):
        course = science_course_context('electricity')
        self.assertEqual(len(course['units']), 6)
        self.assertEqual(len({u['id'] for u in course['units']}), 6)
        for unit in range(7):
            scope = ScopeRequest(subject_id='science', topic='electricity', unit=unit)
            self.assertEqual(scope.scope()[:4], ('grade6', 'science', 'electricity', 'v1'))
            self.assertEqual(scope.legacy_unit(), 1900+unit)
            instructions = build_science_instructions(unit, 'assessment', 'electricity')
            self.assertIn('電気の利用', instructions)
            self.assertNotIn('"questions"', instructions)
            self.assertNotIn(course['writing']['example'], instructions)
            self.assertNotIn('science-grade6-lever', instructions)
        with self.assertRaises(ValidationError):
            ScopeRequest(subject_id='science', topic='electricity', unit=7)
        for u in course['units']:
            self.assertEqual(len(u['questions']), 4)
            for q in u['questions']:
                self.assertEqual(len(set(q['choices'])), 4)
                self.assertIn(q['answer'], range(4))
                self.assertTrue(q['explanation'])
        owner = str(uuid4())
        store = ConversationStore()
        scope = ScopeRequest(subject_id='science', topic='electricity', unit=1)
        cid, _ = store.get(owner, scope.legacy_unit(), None, scope=scope.scope())
        other = ScopeRequest(subject_id='science', topic='lever', unit=1)
        with self.assertRaises(HTTPException):
            store.get(owner, other.legacy_unit(), cid, scope=other.scope())

    def test_science_topics_cannot_share_conversation(self):
        store = ConversationStore()
        owner = str(uuid4())
        combustion = ScopeRequest(subject_id='science', topic='combustion', unit=1)
        solutions = ScopeRequest(subject_id='science', topic='solutions', unit=1)
        cid, _ = store.get(owner, combustion.legacy_unit(), None, scope=combustion.scope())
        with self.assertRaises(HTTPException):
            store.get(owner, solutions.legacy_unit(), cid, scope=solutions.scope())

    def test_catalog_and_bounds(self):
        for unit in range(6):
            scope = ScopeRequest(subject_id='science', topic='combustion', unit=unit)
            self.assertEqual(scope.scope()[:4], ('grade6', 'science', 'combustion', 'v1'))
        for changes in ({'unit':6}, {'subject_id':'math'}, {'grade_id':'grade5'}, {'topic':'ratio'}):
            with self.assertRaises(ValidationError):
                ScopeRequest(**({'subject_id':'science','topic':'combustion','unit':1} | changes))

    def test_context_excludes_answers_and_has_stable_ids(self):
        course = science_course_context()
        self.assertEqual(len({u['id'] for u in course['units']}), 5)
        for unit in range(6):
            instructions = build_science_instructions(unit, 'assessment')
            self.assertIn('理科のAI先生', instructions)
            self.assertNotIn('"questions"', instructions)
            self.assertNotIn('"answer"', instructions)
            expected = course['units'][unit-1]['id'] if unit else 'introduction'
            self.assertIn(expected, instructions)
        for unit in course['units']:
            self.assertEqual(len(unit['questions']), 4)
            for question in unit['questions']:
                self.assertEqual(len(set(question['choices'])), 4)
                self.assertIn(question['answer'], range(4))
                self.assertTrue(question['explanation'])

    def test_science_conversation_rejects_math_and_foreign_owner(self):
        store = ConversationStore()
        owner = str(uuid4())
        science = ScopeRequest(subject_id='science', topic='combustion', unit=1)
        cid, _ = store.get(owner, science.legacy_unit(), None, scope=science.scope())
        math = ScopeRequest(topic='ratio', unit=1)
        for who, scope in ((owner, math), (str(uuid4()), science)):
            with self.assertRaises(HTTPException):
                store.get(who, scope.legacy_unit(), cid, scope=scope.scope())


if __name__ == '__main__':
    unittest.main()
