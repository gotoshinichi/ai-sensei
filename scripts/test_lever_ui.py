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
    expect(page.locator('.science-topic').filter(has_text='てこのはたらき')).to_contain_text('4 Units')
    page.locator('.science-topic').filter(has_text='てこのはたらき').click()
    page.get_by_role('button',name='Unit 1から学ぶ',exact=False).click()
    assert [u['id'] for u in course['units']]==['points','balance','tools','explain']
    for unit in course['units']:
        if unit['id']=='points': expect(page.locator('.lever-rule')).to_have_count(0)
        if unit['id']=='balance': expect(page.locator('.lever-lift')).to_contain_text('200g相当')
        if unit['id']=='points':
            expect(page.locator('.lever-rule')).to_have_count(0)
            expect(page.locator('.lever-lift .lever-calculation')).to_have_count(0)
            for name in ['支点','力点','作用点']:
                page.get_by_role('button',name=name+'を調べる',exact=True).click()
                expect(page.get_by_role('status')).to_contain_text(name)
        elif unit['id']=='balance':
            page.get_by_role('button',name='手を離して確かめる').click()
            expect(page.locator('.combustion-visual').first.get_by_role('status')).to_contain_text('つり合います')
            page.get_by_role('button',name='作用点までの距離を20cmにする',exact=True).click()
            expect(page.get_by_role('slider',name='作用点までの距離',exact=True)).to_have_value('20')
            expect(page.locator('.lever-lift .lever-calculation')).to_contain_text('400g相当')
            page.get_by_role('button',name='作用点までの距離を10cmにする',exact=True).click()
            expect(page.get_by_role('slider',name='作用点までの距離',exact=True)).to_have_value('10')
            page.get_by_role('slider',name='作用点までの距離',exact=True).focus()
            page.keyboard.press('ArrowRight')
            expect(page.get_by_role('button',name='作用点までの距離を20cmにする',exact=True)).to_have_attribute('aria-pressed','true')
            page.keyboard.press('ArrowLeft')
            page.get_by_role('button',name='力を加えてみる').click()
            expect(page.locator('.lever-lift').get_by_role('status')).to_contain_text('つり合っています')
            page.get_by_role('slider',name='押す力',exact=True).fill('250')
            page.get_by_role('button',name='力を加えてみる').click()
            expect(page.locator('.lever-lift').get_by_role('status')).to_contain_text('荷物が上がりました')
            page.get_by_role('slider',name='力点までの距離',exact=True).fill('10')
            page.get_by_role('button',name='力を加えてみる').click()
            expect(page.locator('.lever-lift').get_by_role('status')).to_contain_text('荷物側が下がりました')
            page.get_by_role('slider',name='押す力',exact=True).fill('600')
            page.get_by_role('button',name='力を加えてみる').click()
            expect(page.locator('.lever-lift').get_by_role('status')).to_contain_text('つり合っています')
            page.get_by_role('slider',name='作用点までの距離',exact=True).fill('20')
            page.get_by_role('slider',name='力点までの距離',exact=True).fill('40')
            expect(page.locator('.lever-lift .lever-calculation')).to_contain_text('300g相当')
            page.locator('.lever-lift').get_by_role('button',name='最初にもどす',exact=True).click()
            expect(page.get_by_role('slider',name='押す力',exact=True)).to_have_value('200')
        elif unit['id']=='tools':
            expect(page.locator('.lever-scissors')).to_contain_text('支点：ねじ')
            page.get_by_role('button',name='刃先の方で切る',exact=True).click()
            expect(page.get_by_role('status')).to_contain_text('力は小さく')
            page.get_by_role('button',name='ねじに近い所で切る',exact=True).click()
            expect(page.get_by_role('status')).to_contain_text('大きな力')
            page.locator('.lever-scissors').screenshot(path='.local/lever-scissors.png')
        else:
            expect(page.locator('.lever-rule')).to_contain_text('支点からの距離 × おもりの重さ')
            page.get_by_role('button',name='手を離して確かめる').click()
            expect(page.get_by_role('status')).to_contain_text('つり合います')
            page.get_by_label('左のおもりの数',exact=True).fill('4')
            page.get_by_role('button',name='手を離して確かめる').click()
            expect(page.get_by_role('status')).to_contain_text('左が下がります')
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        page.screenshot(path=f".local/lever-revised-{unit['id']}.png",full_page=True)
        page.set_viewport_size({'width':1280,'height':900})
        page.get_by_role('button',name='参考へ →',exact=True).click()
        expect(page.locator('.science-reference-page')).to_contain_text(unit['furtherReading']['title'])
        if unit['id'] in ('balance','distance'):
            page.locator('.lever-mechanism').screenshot(path=f".local/lever-mechanism-{unit['id']}.png")
        if unit['id']=='explain':
            work=page.locator('.lever-work')
            expect(work.get_by_role('status')).to_contain_text('2N × 0.30m ＝ 0.60J')
            work.get_by_role('button',name='力点までの距離：2倍',exact=True).click()
            expect(work.get_by_role('status')).to_contain_text('3N × 0.20m ＝ 0.60J')
            expect(work.get_by_role('slider',name='持ち上げる高さ')).to_have_attribute('step','10')
            work.get_by_role('slider',name='持ち上げる高さ').fill('50')
            expect(work.get_by_role('status')).to_contain_text('3N × 0.10m ＝ 0.30J')
            expect(work.get_by_role('status')).to_contain_text('6N × 0.05m ＝ 0.30J')
            page.set_viewport_size({'width':390,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            work.screenshot(path='.local/lever-work.png')
            page.locator('.bike-work').screenshot(path='.local/bike-work.png')
            page.set_viewport_size({'width':1280,'height':900})
        if unit['id']=='tools':
            expect(page.locator('.lever-applications')).to_contain_text('ギア')
            bike=page.locator('.lever-bike')
            expect(bike.get_by_role('status')).to_contain_text('後輪2回転')
            bike.get_by_role('button',name='後ろ32枚',exact=True).click()
            expect(bike.get_by_role('status')).to_contain_text('後輪1回転')
            expect(bike.get_by_role('status')).to_contain_text('軸の1倍')
            page.set_viewport_size({'width':390,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            bike.screenshot(path='.local/lever-bicycle-reference.png')
            page.set_viewport_size({'width':1280,'height':900})
        page.get_by_role('button',name='練習問題へ →',exact=True).click()
        for q,field in zip(unit['questions'],page.locator('fieldset').all()):field.get_by_role('radio').nth(q['answer']).check()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        assert page.get_by_role('status').count()==len(unit['questions'])
        for status in page.get_by_role('status').all():expect(status).to_contain_text('正解です')
        if unit['id']!='explain':page.get_by_role('button',name='次のUnitへ →',exact=True).click()
    assert not errors,errors
    browser.close()
    print('PASS: lever 4 Units, 20 questions, balance interactions, mobile')
