from pathlib import Path
import sys
import unittest
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi import HTTPException
from pydantic import ValidationError
from app.ai.context import science_course_context, build_science_instructions
from app.api.teacher import ScopeRequest
from app.repositories.conversations import ConversationStore


class ScienceTests(unittest.TestCase):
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
        for changes in ({'unit':7}, {'subject_id':'math'}, {'grade_id':'grade5'}, {'topic':'electricity'}):
            with self.assertRaises(ValidationError):
                ScopeRequest(**({'subject_id':'science','topic':'solutions','unit':1} | changes))
        for unit in course['units']:
            self.assertEqual(len(unit['questions']), 4)
            for question in unit['questions']:
                self.assertEqual(len(set(question['choices'])), 4)
                self.assertIn(question['answer'], range(4))

    def test_lever_scope_and_content(self):
        course = science_course_context('lever')
        self.assertEqual(len(course['units']), 5)
        for unit in range(6):
            scope = ScopeRequest(subject_id='science', topic='lever', unit=unit)
            self.assertEqual(scope.scope()[2], 'lever')
            self.assertNotIn('"questions"', build_science_instructions(unit, 'assessment', 'lever'))
        with self.assertRaises(ValidationError):
            ScopeRequest(subject_id='science', topic='lever', unit=6)
        for unit in course['units']:
            self.assertEqual(len(unit['questions']), 4)
            for q in unit['questions']:
                self.assertEqual(len(set(q['choices'])), 4)
                self.assertIn(q['answer'], range(4))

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
