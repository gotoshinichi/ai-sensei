"""Run with Web on 3100; APIs are mocked, no external AI requests."""
import json
import os
from pathlib import Path
course=json.loads(Path("content/courses/science-grade6-lever/v1/course.json").read_text(encoding="utf-8"))
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    requests=[]
    def api(route):
        path=route.request.url
        if path.endswith('/auth/me'): data={'enabled':False,'authenticated':False,'email':None}
        elif path.endswith('/health'): data={'mode':'mock','chat_ready':True,'audio_ready':False}
        else:
            body=route.request.post_data_json
            requests.append(body)
            assert body['subject_id']=='science' and body['topic']=='lever'
            assert 'values' not in body
            data={'conversation_id':'00000000-0000-4000-8000-000000000001','answer':'観察したことを比べましょう。','response_id':'00000000-0000-4000-8000-000000000002'}
        route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
    page.route('**/api/**',api)
    page.goto(os.environ.get('SCIENCE_TEST_URL', 'http://127.0.0.1:3100'))
    page.get_by_role('button',name='理科の単元を選ぶ',exact=False).click()
    page.locator('.science-topic').filter(has_text='てこのはたらき').click()
    page.get_by_role('button',name='Unit 1から学ぶ',exact=False).click()
    for unit in course['units']:
        page.get_by_role('button',name='さわってみよう →',exact=True).click()
        expect(page.locator('.lever-rule')).to_contain_text('支点からの距離 × おもりの重さ')
        page.get_by_role('button',name='手を離して確かめる').click()
        expect(page.get_by_role('status')).to_contain_text('つり合います')
        page.get_by_label('左のおもりの数',exact=True).fill('4')
        page.get_by_role('button',name='手を離して確かめる').click()
        expect(page.get_by_role('status')).to_contain_text('左が下がります')
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        page.screenshot(path='.local/lever-mobile.png',full_page=True)
        page.set_viewport_size({'width':1280,'height':900})
        page.get_by_role('button',name='練習問題へ →',exact=True).click()
        for q,field in zip(unit['questions'],page.locator('fieldset').all()):field.get_by_role('radio').nth(q['answer']).check()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        assert page.get_by_role('status').count()==4
        for status in page.get_by_role('status').all():expect(status).to_contain_text('正解です')
        if unit['id']!='explain':page.get_by_role('button',name='次のUnitへ →',exact=True).click()
    assert not errors,errors
    browser.close()
    print('PASS: lever 5 Units, 20 questions, balance interactions, mobile')
