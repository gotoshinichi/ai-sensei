"""Chat diagrams/reference UI; mock APIs. Use port 3100 or --offline after build."""
import json
import mimetypes
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    reply_number = 0
    def api(route):
        global reply_number
        path = urlparse(route.request.url).path
        if path.endswith('/auth/me'):
            data = {'enabled': False, 'authenticated': False}
        elif path.endswith('/health'):
            data = {'mode': 'openai', 'chat_ready': True, 'audio_ready': False, 'evaluation_logging': True}
        elif path.endswith('/chat/open'):
            data = {'conversation_id': '00000000-0000-4000-8000-000000000001'}
        elif path.endswith('/chat'):
            reply_number += 1
            diagrams = [
                {'kind': 'fraction', 'caption': '同じ大きさに4等分', 'labels': [], 'values': [3,4]},
                {'kind': 'bars', 'caption': '水の量（mL）', 'labels': ['A', 'B'], 'values': [20,40]},
            ] if reply_number == 1 else [
                {'kind': 'steps', 'caption': '水の変化', 'labels': ['水', '水蒸気', '水'], 'values': []}]
            data = {'answer': '**図で考えよう。** [未検証リンク](https://example.org) ![画像](https://example.org/a.png)',
                    'diagrams': diagrams, 'references': [{'url': 'https://www.mext.go.jp/education/', 'title': '学習の参考資料', 'publisher': 'www.mext.go.jp'}] if reply_number == 1 else [],
                    'search_status': 'found' if reply_number == 1 else 'unavailable',
                    'response_id': f'answer-{reply_number}', 'conversation_id': '00000000-0000-4000-8000-000000000001'}
        else:
            data = {'status': 'reset'}
        route.fulfill(status=200, content_type='application/json', body=json.dumps(data))
    if '--offline' in sys.argv:
        # Exercise the production bundle when the sandbox blocks localhost sockets.
        web = Path(__file__).resolve().parents[1] / 'apps/web'
        def built_page(route):
            path = urlparse(route.request.url).path
            if path.startswith('/api/'):
                return api(route)
            asset = (web / '.next/server/app/grade6.html' if path == '/grade6' else
                     web / '.next' / path.removeprefix('/_next/') if path.startswith('/_next/') else
                     web / 'public' / path.lstrip('/'))
            if not asset.is_file():
                return route.fulfill(status=404, body='')
            route.fulfill(status=200, content_type=mimetypes.guess_type(str(asset))[0] or 'application/octet-stream', body=asset.read_bytes())
        page.route('**/*', built_page)
    else:
        page.route('**/api/**', api)
    page.goto('http://127.0.0.1:3100/grade6')
    page.get_by_role('button', name='算数の単元を選ぶ', exact=False).click()
    page.get_by_role('button', name='先生に聞く', exact=False).click()
    expect(page.locator('.chat-disclaimer')).to_contain_text('質問と回答を暗号化して保存します')
    page.get_by_text('会話の保存について', exact=True).click()
    expect(page.locator('.chat-log-notice')).to_contain_text('ログアウトでも消えません')
    page.get_by_text('会話の保存について', exact=True).click()
    question = page.get_by_role('textbox', name='先生への質問（音声の認識結果も確認できます）')
    question.fill('3/4を図で教えて')
    page.get_by_role('button', name='質問を送る', exact=True).click()
    expect(page.get_by_role('img', name='4等分したうち3つ。3/4')).to_be_visible()
    expect(page.get_by_text('A：20', exact=True)).to_be_visible()
    expect(page.get_by_role('link', name='学習の参考資料')).to_have_attribute('rel', 'noopener noreferrer')
    expect(page.locator('.message a[href="https://example.org"]')).to_have_count(0)
    expect(page.locator('.message img')).to_have_count(0)
    assert page.locator('.chat-illustration').evaluate_all('(els) => els.every(e => e.scrollWidth <= e.clientWidth)')
    page.get_by_role('img', name='4等分したうち3つ。3/4').scroll_into_view_if_needed()
    expect(page.get_by_role('img', name='4等分したうち3つ。3/4')).to_be_in_viewport()
    Path('.local').mkdir(exist_ok=True)
    page.screenshot(path='.local/chat-media-mobile.png')
    question.fill('水の変化を教えて')
    page.get_by_role('button', name='質問を送る', exact=True).click()
    expect(page.get_by_text('2. 水蒸気', exact=True)).to_be_visible()
    expect(page.get_by_text('参考ページの検索ができませんでした。教材をもとにした説明を表示しています。')).to_be_visible()
    page.get_by_role('button', name='会話を新しくする', exact=False).click()
    expect(page.locator('.chat-illustration')).to_have_count(0)
    expect(page.locator('.chat-references')).to_have_count(0)
    assert not errors, errors
    browser.close()
    print('PASS: fraction, bars, steps, citations, unverified links, mobile layout, search failure, reset')
