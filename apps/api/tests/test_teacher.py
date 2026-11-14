import json
from pathlib import Path
import sys
import unittest
from types import SimpleNamespace
from unittest.mock import patch, Mock
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi import HTTPException, Request, Response
from pydantic import ValidationError
from app.ai.context import build_instructions, course_context, build_math_instructions
from app.ai import provider
from app.api import teacher
from app.repositories.conversations import ConversationStore, MAX_TURNS, TTL

def request(owner):
    return Request({'type': 'http', 'headers': [(b'cookie', f'teacher_session={owner}'.encode())]})

class TeacherTests(unittest.TestCase):
    def setUp(self):
        self.owner = str(uuid4())
        self.store = ConversationStore()
        self.store_patch = patch.object(teacher, 'store', self.store)
        self.settings_patch = patch.object(teacher, 'settings', SimpleNamespace(mode='openai', api_key='test-secret', model='test-model'))
        self.store_patch.start(); self.settings_patch.start()
        teacher.calls.clear()
        self.addCleanup(self.store_patch.stop); self.addCleanup(self.settings_patch.stop)

    def ask(self, message='平均は何？', **kwargs):
        return teacher.chat(teacher.Question(message=message, unit=kwargs.pop('unit', 1), **kwargs), request(self.owner), Response())

    def test_full_course_and_current_context(self):
        text = build_instructions(1, 'practice', [3,4,4,6,9], True)
        self.assertIn('カリキュラム上の位置づけ', text)
        self.assertIn('ヒストグラム', text)
        self.assertIn('"mean": 5.2', text)
        self.assertIn('"learner_context": null', text)
        self.assertIn('"leveled_display": true', text)
        self.assertEqual([u['id'] for u in course_context()['units']], list(range(9)))

    def test_history_is_owned_and_truncated(self):
        with patch.object(teacher, 'generate', return_value='平均はならした数です。') as generate:
            reply = self.ask()
            cid = reply['conversation_id']
            for i in range(7):
                self.ask(f'続き{i}', conversation_id=cid)
            self.assertEqual(len(self.store.items[cid].history),12)
            self.assertEqual(len(generate.call_args.args[1]),12)
            self.assertEqual(generate.call_args.args[1][-1]['role'], 'assistant')
            self.assertNotIn('test-secret', json.dumps(reply, ensure_ascii=False))

    def test_foreign_owner_and_unit_cannot_read_history(self):
        cid, _ = self.store.get(self.owner, 1, None)
        for owner, unit in [(str(uuid4()), 1), (self.owner, 2)]:
            with self.assertRaises(HTTPException) as error:
                self.store.get(owner, unit, cid)
            self.assertEqual(error.exception.status_code,404)

    def test_no_browser_supplied_history_or_learner_data(self):
        for field in ('history', 'learner_context', 'instructions', 'model'):
            with self.assertRaises(ValidationError):
                teacher.Question(message='質問',unit=1,**{field:'forged'})

    def test_failed_response_not_saved(self):
        with patch.object(teacher, 'generate', side_effect=RuntimeError('private-details')):
            with self.assertRaises(HTTPException) as error: self.ask()
        self.assertNotIn('private-details', error.exception.detail)
        self.assertTrue(all(not c.history and c.turns == 0 for c in self.store.items.values()))

    def test_expiration_and_turn_limit(self):
        cid, c = self.store.get(self.owner, 1, None)
        c.updated -= TTL + 1
        with self.assertRaises(HTTPException): self.store.get(self.owner,1,cid)
        cid, c = self.store.get(self.owner, 1, None, scope=teacher.ScopeRequest(unit=1).scope())
        c.turns = MAX_TURNS
        with self.assertRaises(HTTPException) as error: self.ask(conversation_id=cid)
        self.assertEqual(error.exception.status_code,429)

    def test_reset_cannot_delete_other_browser(self):
        foreign, _ = self.store.get(str(uuid4()),1,None)
        own, _ = self.store.get(self.owner,1,None)
        with self.assertRaises(HTTPException):
            teacher.reset(teacher.ResetRequest(conversation_id=foreign, context=teacher.ScopeRequest(unit=1)), request(self.owner))
        self.assertIn(foreign,self.store.items)
        teacher.reset(teacher.ResetRequest(), request(self.owner))
        self.assertNotIn(own,self.store.items)
        self.assertIn(foreign,self.store.items)

    def test_provider_uses_stateless_server_instructions(self):
        fake = Mock()
        fake.responses.create.return_value = SimpleNamespace(status='completed', output_text='返答')
        with patch.object(provider,'client',return_value=fake), patch.object(provider,'settings',SimpleNamespace(mode='openai',api_key='test',model='test-model',max_output_tokens=1800)):
            self.assertEqual(provider.generate('指導方針', [], '質問'),'返答')
        params = fake.responses.create.call_args.kwargs
        self.assertFalse(params['store'])
        self.assertEqual(params['instructions'],'指導方針')
        self.assertEqual(params['input'],[{'role':'user','content':'質問'}])

    def test_assessment_does_not_include_live_answer(self):
        text = build_instructions(1,'assessment',[3,4,4,6,9])
        self.assertNotIn('"calculated"',text)
        self.assertIn('最終解答を代筆せず',text)

    def test_updated_practice_context_matches_learning_diagrams(self):
        text = build_instructions(1, 'practice', [2,4,4,6,10])
        self.assertIn('"visible_metrics": ["mean"]', text)
        self.assertIn('"mean": 5.2', text)
        text = build_instructions(3, 'practice', [9,2,6,4,4])
        self.assertIn('"visible_metrics": ["median"]', text)
        self.assertIn('"person": "E", "value": 4, "position": 3, "is_middle": true', text)
        text = build_instructions(7, 'practice', None)
        self.assertIn('"lower_inclusive": 0, "upper_exclusive": 10, "people": 5', text)
        self.assertIn('"lower_inclusive": 10, "upper_exclusive": 20, "people": 6', text)

    def test_age_datasets_preserve_totals_and_context(self):
        town = course_context()['datasets']['town_ages']
        self.assertEqual(len(town['values']), 40)
        for unit in (6, 7):
            text = build_instructions(unit, 'practice', [0, 0, 0, 0, 0])
            location = json.loads(text.split('# 現在の画面（データ）\n')[1].split('\n\n#')[0])
            self.assertEqual([b['people'] for b in location['practice']['frequencies']], [5,6,8,7,6,4,3,1])
            self.assertIsNone(location['practice']['learner_answers'])
        population = course_context()['datasets']['japan_population']
        for series in population['series']:
            self.assertEqual(sum(series['counts']) + series['over80'], series['knownAgeTotal'])
            self.assertEqual(sum(series['source_5year_counts'][13:]), series['over65'])
        self.assertEqual(population['series'][1]['total'] - population['series'][1]['knownAgeTotal'], 2931838)

    def test_math_topic_context_and_conversation_boundary(self):
        text = build_math_instructions('fractions', 6, 'assessment')
        self.assertIn('逆数', text)
        self.assertNotIn('"answer"', text)
        self.assertNotIn('"feedback"', text)
        self.assertNotIn('ヒストグラム', text)
        cid, _ = self.store.get(self.owner, 1, None)
        with self.assertRaises(HTTPException):
            self.store.get(self.owner, 101, cid)

    def test_writing_feedback_is_stateless_and_uses_server_task(self):
        with patch.object(teacher, 'generate', return_value='よく説明できた点：両方を2でわっています。') as generate:
            for unit, task in [(2, 'explain'), (7, 'share')]:
                reply = teacher.writing_feedback(teacher.WritingSubmission(unit=unit, task_id=task, text='両方を同じ数でわります。'))
                instructions, history, submission = generate.call_args.args
                self.assertEqual(history, [])
                self.assertEqual(submission, '両方を同じ数でわります。')
                self.assertIn('書き直し例', instructions)
                self.assertIn('添削対象のデータ', instructions)
                self.assertIn('4：2と2：1' if unit == 2 else '600×4/6', instructions)
                self.assertEqual(reply['mode'], 'openai')
            self.assertEqual(len(self.store.items), 0)
        self.assertNotIn('writingTasks', build_math_instructions('ratio', 6, 'assessment'))

    def test_writing_validation_and_failure_do_not_return_demo_feedback(self):
        for values in [dict(unit=0, task_id='explain', text='文'), dict(unit=8, task_id='explain', text='文'), dict(unit=1, task_id='explain', text=' '), dict(unit=1, task_id='explain', text='あ'*2001), dict(unit=1, task_id='explain', text='文', history=[])]:
            with self.assertRaises(ValueError):
                teacher.WritingSubmission(**values)
        with self.assertRaises(HTTPException) as error:
            teacher.writing_feedback(teacher.WritingSubmission(unit=2, task_id='share', text='文'))
        self.assertEqual(error.exception.status_code, 422)
        body = teacher.WritingSubmission(unit=2, task_id='explain', text='4と2を2でわります。')
        with patch.object(teacher, 'settings', SimpleNamespace(mode='mock', api_key='')):
            with self.assertRaises(HTTPException) as error:
                teacher.writing_feedback(body)
            self.assertEqual(error.exception.status_code, 503)
        with patch.object(teacher, 'generate', side_effect=RuntimeError('incomplete')):
            with self.assertRaises(HTTPException) as error:
                teacher.writing_feedback(body)
            self.assertEqual(error.exception.status_code, 503)
        # A failed request releases the shared concurrency slot.
        with patch.object(teacher, 'generate', return_value='添削'):
            self.assertEqual(teacher.writing_feedback(body)['feedback'], '添削')

    def test_ratio_context_and_unit_bounds(self):
        text = build_math_instructions('ratio', 6, 'assessment')
        self.assertIn('ratio-6', text)
        self.assertIn('内項', text)
        self.assertNotIn('"questions"', text)
        teacher.Question(message='質問', topic='ratio', unit=6)
        with self.assertRaises(ValueError):
            teacher.Question(message='質問', topic='ratio', unit=8)

    def test_ratio_inserted_unit_does_not_reuse_cross_product_conversation(self):
        old_id, _ = self.store.get(self.owner, 706, None)
        with patch.object(teacher, 'generate', return_value='説明') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='ratio', unit=6, conversation_id=old_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='ratio', unit=6)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 707)
            # Scope-less pre-upgrade conversations must not be adopted.
            with self.assertRaises(HTTPException):
                self.ask(topic='ratio', unit=7, conversation_id=old_id)
            fresh = self.ask(topic='ratio', unit=7)
            self.ask(topic='ratio', unit=7, conversation_id=fresh['conversation_id'])

    def test_inserted_ratio_writing_uses_scale_lesson(self):
        with patch.object(teacher, 'generate', return_value='説明') as generate:
            teacher.writing_feedback(teacher.WritingSubmission(unit=6, task_id='explain', text='同じ倍率にします。'))
            self.assertIn('5/10', generate.call_args.args[0])
            self.assertIn('右側のx', generate.call_args.args[0])
            self.assertEqual(generate.call_args.args[1], [])

    def test_proportion_context_and_unit_bounds(self):
        text = build_math_instructions('proportion', 5, 'assessment')
        self.assertIn('proportion-5', text)
        self.assertIn('比例と反比例', text)
        self.assertNotIn('"questions"', text)
        teacher.Question(message='質問', topic='proportion', unit=5)
        with self.assertRaises(ValueError):
            teacher.Question(message='質問', topic='proportion', unit=6)

    def test_new_number_courses_context_and_bounds(self):
        for topic in ('mixed', 'expressions', 'equations', 'scaling', 'symmetry', 'circle', 'volume', 'estimation', 'inquiry', 'probability', 'wordproblems'):
            last_unit = 6 if topic in ('equations', 'circle') else 5 if topic in ('scaling', 'symmetry', 'circle', 'volume', 'estimation', 'inquiry', 'probability', 'wordproblems') else 4
            text = build_math_instructions(topic, last_unit, 'assessment')
            self.assertIn(f'{topic}-{last_unit}', text)
            self.assertNotIn('"questions"', text)
            teacher.Question(message='質問', topic=topic, unit=last_unit)
            with self.assertRaises(ValueError):
                teacher.Question(message='質問', topic=topic, unit=last_unit + 1)

    def test_wordproblems_writing_and_subject_scope(self):
        q = teacher.Question(message='式にするには？', topic='wordproblems', unit=5)
        self.assertEqual(q.scope(), ('grade6', 'math', 'wordproblems', '1.0.0', 'wordproblems-5'))
        self.assertEqual(q.legacy_unit(), 2605)
        with self.assertRaises(ValueError):
            teacher.Question(message='質問', topic='wordproblems', unit=1, subject_id='science')
        submission = teacher.WritingSubmission(topic='wordproblems', unit=5, task_id='wordproblems-cake', text='失敗した数をx個とします。')
        unit = teacher.number_course_context(submission.topic)['units'][4]
        task = next(t for t in unit['writingTasks'] if t['id'] == submission.task_id)
        instructions = teacher.writing_instructions(unit, task)
        self.assertIn('(100 − x) × 1/20 = 4', instructions)
        self.assertIn('同値の式', instructions)
        with self.assertRaises(ValueError):
            teacher.WritingSubmission(topic='wordproblems', unit=6, task_id='wordproblems-cake', text='説明')

    def test_fraction_v2_curriculum_and_unit_validation(self):
        text = build_math_instructions('fractions', 6, 'assessment')
        context = json.loads(text.split('以下はサーバーが選んだ教材です。\n')[1])
        self.assertEqual(context['course']['version'], '2.0.0')
        self.assertEqual(len(context['course']['units']), 6)
        self.assertEqual(context['current_unit_id'], 'fractions-v2-challenge')
        self.assertNotIn('wordQuestions', text)
        self.assertNotIn('answer', context['course']['units'][5])
        for unit in (7, 8, 99):
            with self.assertRaises(ValidationError):
                teacher.Question(message='質問', topic='fractions', unit=unit)
        teacher.Question(message='質問', topic='statistics', unit=8)
        with self.assertRaises(ValidationError):
            teacher.Question(message='質問', topic='statistics', unit=9)

    def test_scaling_uses_its_own_curriculum_and_conversation(self):
        text = build_math_instructions('scaling', 5, 'reading')
        self.assertIn('縮尺', text)
        self.assertIn('scaling-5', text)
        self.assertNotIn('"questions"', text)
        other_id, _ = self.store.get(self.owner, 801, None)
        with patch.object(teacher, 'generate', return_value='対応する辺を比べましょう。') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='scaling', unit=1, conversation_id=other_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='scaling', unit=1)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 901)

    def test_final_writing_topics_use_only_the_selected_task(self):
        for topic, keyword in [('scaling', '1500'), ('proportion', '12'), ('symmetry', '180'), ('circle', '28.26'), ('volume', '6.28'), ('estimation', '約600'), ('inquiry', '15分'), ('probability', '1/3')]:
            with patch.object(teacher, 'generate', return_value='添削') as generate:
                last_unit = 6 if topic == 'circle' else 5
                body = teacher.WritingSubmission(topic=topic, unit=last_unit, task_id='explain', text='理由を説明します。')
                self.assertEqual(teacher.writing_feedback(body)['feedback'], '添削')
                instructions, history, submission = generate.call_args.args
                self.assertIn(keyword, instructions)
                self.assertEqual(history, [])
                self.assertEqual(submission, body.text)
                self.assertNotIn('writingTasks', build_math_instructions(topic, last_unit, 'assessment'))
            with self.assertRaises(ValueError):
                teacher.WritingSubmission(topic=topic, unit=last_unit + 1, task_id='explain', text='文')
            with self.assertRaises(HTTPException) as error:
                teacher.writing_feedback(teacher.WritingSubmission(topic=topic, unit=1, task_id='explain', text='文'))
            self.assertEqual(error.exception.status_code, 422)
        self.assertEqual(len(self.store.items), 0)

    def test_symmetry_rejects_other_course_conversation(self):
        other_id, _ = self.store.get(self.owner, 901, None)
        with patch.object(teacher, 'generate', return_value='説明') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='symmetry', unit=1, conversation_id=other_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='symmetry', unit=1)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 1001)

    def test_circle_has_its_own_teacher_conversation(self):
        other_id, _ = self.store.get(self.owner, 1001, None)
        with patch.object(teacher, 'generate', return_value='半径を確かめましょう。') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='circle', unit=1, conversation_id=other_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='circle', unit=1)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 1101)
            self.assertIn('円の面積', generate.call_args.args[0])

    def test_circle_inserted_pi_lesson_does_not_reuse_area_history(self):
        old_id, _ = self.store.get(self.owner, 1102, None)
        with patch.object(teacher, 'generate', return_value='内側と外側を比べましょう。') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='circle', unit=2, conversation_id=old_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='circle', unit=2)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 1106)
            self.assertIn('正六角形', generate.call_args.args[0])
            for unit, scope in [(3, 1102), (4, 1103), (5, 1104), (6, 1105)]:
                reply = self.ask(topic='circle', unit=unit)
                self.assertEqual(self.store.items[reply['conversation_id']].unit, scope)

    def test_volume_rejects_circle_teacher_history(self):
        other_id, _ = self.store.get(self.owner, 1101, None)
        with patch.object(teacher, 'generate', return_value='底面積を確かめましょう。') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='volume', unit=1, conversation_id=other_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='volume', unit=1)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 1201)
            self.assertIn('角柱・円柱の体積', generate.call_args.args[0])

    def test_probability_keeps_its_own_teacher_context(self):
        other_id, _ = self.store.get(self.owner, 1401, None)
        with patch.object(teacher, 'generate', return_value='全部で何通りありますか。') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='probability', unit=1, conversation_id=other_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='probability', unit=1)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 1501)
            self.assertIn('確率の基礎', generate.call_args.args[0])

    def test_inquiry_keeps_its_own_teacher_context(self):
        other_id, _ = self.store.get(self.owner, 1301, None)
        with patch.object(teacher, 'generate', return_value='どの数値を根拠にしますか。') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='inquiry', unit=1, conversation_id=other_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='inquiry', unit=1)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 1401)
            self.assertIn('統計的な問題解決', generate.call_args.args[0])

    def test_estimation_keeps_its_own_teacher_context(self):
        other_id, _ = self.store.get(self.owner, 1201, None)
        with patch.object(teacher, 'generate', return_value='どの形とみなしましたか。') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='estimation', unit=1, conversation_id=other_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='estimation', unit=1)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 1301)
            self.assertIn('概数とおよその面積', generate.call_args.args[0])

    def test_fraction_v1_history_cannot_enter_v2(self):
        old_id, _ = self.store.get(self.owner, 101, None)
        with patch.object(teacher, 'generate', return_value='説明') as generate:
            with self.assertRaises(HTTPException) as error:
                self.ask(topic='fractions', unit=1, conversation_id=old_id)
            self.assertEqual(error.exception.status_code, 404)
            generate.assert_not_called()
            reply = self.ask(topic='fractions', unit=1)
            self.assertEqual(self.store.items[reply['conversation_id']].unit, 301)

    def test_global_rate_limit(self):
        for _ in range(12): teacher.check_rate()
        with self.assertRaises(HTTPException) as error: teacher.check_rate()
        self.assertEqual(error.exception.status_code,429)

    def test_bad_question(self):
        for data in ({'message':' ','unit':1},{'message':'a','unit':9},{'message':'a','unit':1,'values':[float('nan')]*5}):
            with self.assertRaises(ValidationError): teacher.Question(**data)

if __name__ == '__main__': unittest.main()
