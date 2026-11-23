import json
from pathlib import Path
import sys
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi import Request, Response, HTTPException
from pydantic import ValidationError
from app.ai.chat_media import Diagram, ChatResult, generate_chat, official_url, extract_references, OFFICIAL_DOMAINS
from app.api import teacher
from app.repositories.conversations import ConversationStore


def search_response(url='https://www.mext.go.jp/education/example', cited=None, source=True):
    return SimpleNamespace(status='completed', model_dump=lambda: {'output': [
        {'type': 'web_search_call', 'status': 'completed', 'action': {'sources': [{'url': url}] if source else []}},
        {'type': 'message', 'content': [{'annotations': [
            {'type': 'url_citation', 'url': cited or url, 'title': '公式教材'}]}]},
    ]})


class ChatMediaTests(unittest.TestCase):
    def test_official_hosts_not_lookalikes(self):
        self.assertTrue(official_url('https://www.mext.go.jp/a'))
        for url in ['http://mext.go.jp/a', 'https://mext.go.jp.evil.org/a', 'https://evilmext.go.jp/',
                    'https://user@mext.go.jp/', 'https://mext.go.jp:999/a', 'javascript:alert(1)',
                    'https://mext.go.jp\\@evil.org/', 'https://mext.go.jp/\nx', None]:
            self.assertFalse(official_url(url), url)

    def test_only_cited_retrieved_official_urls(self):
        self.assertEqual(len(extract_references(search_response())), 1)
        self.assertEqual(extract_references(search_response(source=False)), [])
        self.assertEqual(extract_references(search_response(cited='https://www.mext.go.jp/invented')), [])
        self.assertEqual(extract_references(search_response(url='https://example.org/')), [])

    def test_diagram_bounds(self):
        for values in ([3, 4], [0, 1], [20, 20]):
            Diagram(kind='fraction', caption='等分', labels=[], values=values)
        for values in ([5, 4], [1, 0], [1, 21], [1.2, 4], [True, 4]):
            with self.assertRaises(ValidationError):
                Diagram(kind='fraction', caption='等分', labels=[], values=values)
        with self.assertRaises(ValidationError):
            Diagram(kind='bars', caption='比較', labels=['A'], values=[float('nan')])
        with self.assertRaises(ValidationError):
            Diagram(kind='steps', caption='順序', labels=['A'], values=[])

    def run_generation(self, *, search=True, allowed=True, diagrams=None, found=None):
        api = Mock()
        plan = SimpleNamespace(status='completed', output_text=json.dumps({
            'answer': '4つのうち3つです。', 'diagrams': diagrams or [], 'search': search}))
        api.responses.create.side_effect = [plan, found or search_response()]
        result = generate_chat(api, SimpleNamespace(model='test', timeout=45, max_output_tokens=1800),
                               '指導方針', [{'role': 'user', 'content': '秘密の会話'}], '私の名前は秘密',
                               '公開教材 分数の意味', allowed)
        return api, result

    def test_search_minimal_data_and_filter(self):
        api, result = self.run_generation()
        params = api.responses.create.call_args.kwargs
        self.assertEqual(params['input'], '公開教材 分数の意味')
        self.assertNotIn('秘密', json.dumps(params, ensure_ascii=False))
        self.assertFalse(params['store'])
        self.assertEqual(params['tools'][0]['filters']['allowed_domains'], list(OFFICIAL_DOMAINS))
        self.assertEqual(params['max_tool_calls'], 1)
        self.assertEqual(result.search_status, 'found')

    def test_shared_dialogue_policy_reaches_chat_model(self):
        api, _ = self.run_generation(search=False)
        instructions = api.responses.create.call_args.kwargs['instructions']
        self.assertIn('学年を超える内容でも、質問にまずまっすぐ答える', instructions)
        self.assertIn('独立した概念・理由の質問には直接答える', instructions)
        self.assertIn('(-1)×1+(-1)×(-1)=0', instructions)
        self.assertIn('会話の分離は守る', instructions)

    def test_no_search_for_assessment_or_no_need(self):
        for options in ({'allowed': False}, {'search': False}):
            api, result = self.run_generation(**options)
            self.assertEqual(api.responses.create.call_count, 1)
            self.assertEqual(result.references, [])

    def test_search_failure_keeps_answer_and_diagram(self):
        from openai import APIConnectionError
        import httpx
        error = APIConnectionError(request=httpx.Request('POST', 'https://example.org'))
        _, result = self.run_generation(found=error, diagrams=[
            {'kind': 'fraction', 'caption': '4等分', 'labels': [], 'values': [3,4]},
            {'kind': 'fraction', 'caption': '不正', 'labels': [], 'values': [5,4]}])
        self.assertEqual(result.search_status, 'unavailable')
        self.assertEqual(len(result.diagrams), 1)
        self.assertIn('4等分したうち3つ', result.spoken_text())

    def test_uncited_search_prose_is_never_displayed(self):
        _, result = self.run_generation(found=search_response(source=False))
        self.assertEqual(result.search_status, 'no_sources')
        self.assertEqual(result.references, [])

    def test_result_scope_and_reset(self):
        store = ConversationStore()
        owner = str(uuid4())
        req = Request({'type': 'http', 'headers': [(b'cookie', f'teacher_session={owner}'.encode())]})
        result = ChatResult('説明', [{'kind': 'fraction', 'caption': '分数', 'labels': [], 'values': [3,4]}],
                            [{'url': 'https://www.mext.go.jp/', 'title': '参考', 'publisher': 'www.mext.go.jp'}], 'found')
        teacher.calls.clear()
        with patch.object(teacher, 'store', store), patch.object(teacher, 'generate', return_value=result):
            reply = teacher.chat(teacher.Question(message='図で説明して', unit=1), req, Response())
            c = store.items[reply['conversation_id']]
            self.assertIn('4等分したうち3つ', c.history[-1]['content'])
            self.assertNotIn('https:', c.answers[reply['response_id']])
            with self.assertRaises(HTTPException):
                store.get(owner, 1, reply['conversation_id'], scope=('grade5','math'))
            def reset(*args, **kwargs):
                store.reset(owner)
                return result
            with patch.object(teacher, 'generate', side_effect=reset):
                with self.assertRaises(HTTPException):
                    teacher.chat(teacher.Question(message='続き', unit=1, conversation_id=reply['conversation_id']), req, Response())

    def test_public_queries_for_all_catalogs(self):
        for (grade, subject), topics in teacher.PUBLIC_TEACHERS.items():
            for topic in topics:
                for unit in (0, 1) if topic not in ('curriculum', 'g5-curriculum') else (0,):
                    q = teacher.ScopeRequest(grade_id=grade, subject_id=subject, topic=topic, unit=unit)
                    self.assertTrue(q.public_search_query().startswith('小学生向け'))


if __name__ == '__main__':
    unittest.main()
