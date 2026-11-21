"""Run with Web on 3100; APIs are mocked, no external AI requests."""
import json
import os
from pathlib import Path
course=json.loads(Path("content/courses/science-grade6/science-grade6-combustion/v1/course.json").read_text(encoding="utf-8"))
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
            assert body['subject_id']=='science' and body['topic']=='combustion'
            assert 'values' not in body
            data={'conversation_id':'00000000-0000-4000-8000-000000000001','answer':'観察したことを比べましょう。','response_id':'00000000-0000-4000-8000-000000000002'}
        route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
    page.route('**/api/**',api)
    page.goto(os.environ.get('SCIENCE_TEST_URL', 'http://127.0.0.1:3100/grade6'))
    page.get_by_role('button',name='理科の単元を選ぶ',exact=False).click()
    page.locator('.science-topic').filter(has_text='物の燃え方と空気').click()
    expect(page.get_by_role('heading',name='同じ火なのに、どうして？')).to_be_visible()
    page.screenshot(path='.local/combustion-introduction.png',full_page=True)
    page.get_by_role('button',name='Unit 1から学ぶ').click()
    for unit in range(1,6):
        page.get_by_role('button',name='より深く学ぼうへ →',exact=True).click()
        if unit==1:
            expect(page.locator('.airflow-reference')).to_be_visible()
            expect(page.locator('.combustion-closed-reference')).to_have_count(0)
            page.locator('.airflow-reference').screenshot(path='.local/airflow-reference.png')
        if unit==3:
            expect(page.locator('.science-reference-page')).to_be_visible()
            expect(page.locator('.combustion-closed-reference')).to_contain_text('C + O₂ → CO₂')
            page.set_viewport_size({'width':390,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            page.screenshot(path='.local/combustion-closed-reference.png',full_page=True)
            page.set_viewport_size({'width':1280,'height':900})
        if unit==4:
            expect(page.locator('.combustion-co-reference')).to_contain_text('2C + O₂ → 2CO')
            expect(page.locator('.combustion-co-reference')).to_contain_text('渡しにくくなる')
            expect(page.locator('.combustion-co-reference svg')).to_have_count(4)
            page.set_viewport_size({'width':390,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            page.screenshot(path='.local/combustion-co-reference.png',full_page=True)
            page.set_viewport_size({'width':1280,'height':900})
        if unit in (3,4):
            reference=page.locator('.combustion-reference').first
            expect(reference.get_by_text('気体になったろう ＋ 酸素 → 二酸化炭素 ＋ 水（主な生成物）' if unit==3 else '水酸化カルシウム ＋ 二酸化炭素 → 炭酸カルシウム（白い固体）＋ 水',exact=True)).to_be_visible()
            assert reference.locator('.combustion-process li').count()==(5 if unit==3 else 4)
            page.set_viewport_size({'width':390,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            page.screenshot(path=f'.local/combustion-reference-{unit}.png',full_page=True)
            page.set_viewport_size({'width':1280,'height':900})
        page.get_by_role('button',name='← 読んでみように戻る',exact=True).click()
        page.wait_for_function('window.scrollY < 50')
        if unit in (1,3):
            page.get_by_role('button',name='観察を再生',exact=True).click()
            page.get_by_role('button',name='一時停止',exact=True).click()
            page.get_by_role('slider').fill('100')
            if unit==1: expect(page.get_by_role('status')).to_contain_text('火が消えました')
            else: expect(page.get_by_role('status')).to_contain_text('燃え続けました')
            page.get_by_role('button',name='B：上下に空気の通り道' if unit==1 else '酸素',exact=True).click()
            page.get_by_role('slider').fill('100')
            expect(page.get_by_role('status')).to_contain_text('燃え続けました' if unit==1 else '激しく燃えました')
        if unit==2:
            page.get_by_role('combobox').select_option('1')
            assert page.locator('.combustion-air-grid span').count()==100
        if unit==4:
            progress=page.get_by_role('slider',name='燃焼と石灰水の観察の進みぐあい',exact=True)
            readings=[]
            for value in ['0','45','90','100']:
                progress.fill(value)
                readings.append([float(page.get_by_role('meter',name=label).get_attribute('aria-valuenow')) for label in ['酸素の割合','二酸化炭素の割合']]+[float(page.locator('.lime-cloud').get_attribute('opacity'))])
            assert readings[0][0]>readings[1][0]>readings[2][0]==readings[3][0]
            assert readings[0][1]<readings[1][1]<readings[2][1]==readings[3][1]
            assert readings[0][2]<readings[1][2]<readings[2][2]==1
            expect(page.get_by_role('status')).to_contain_text('火が消えました')
            expect(page.get_by_role('button',name='燃焼を再生',exact=True)).to_be_disabled()
            progress.fill('99')
            page.get_by_role('button',name='燃焼を再生',exact=True).click()
            expect(progress).to_have_value('100')
            page.get_by_role('button',name='最初にもどす',exact=True).click()
            expect(progress).to_have_value('0')
            page.get_by_role('button',name='燃焼を再生',exact=True).click()
            page.get_by_role('button',name='一時停止',exact=True).click()
            progress.fill('45')
            page.set_viewport_size({'width':390,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            page.locator('.combustion-changes-animation').screenshot(path='.local/combustion-linked-animation.png')
            page.set_viewport_size({'width':1280,'height':900})
        page.get_by_role('button',name='より深く学ぼうへ →',exact=True).click()
        expect(page.locator('.science-reference-page')).to_be_visible()
        page.get_by_role('button',name='練習問題へ →',exact=True).click()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        assert page.get_by_text('未回答',exact=True).count()==len(course['units'][unit-1]['questions'])
        for q,field in zip(course['units'][unit-1]['questions'],page.locator('fieldset').all()):field.get_by_role('radio').nth(q['answer']).check()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        assert page.get_by_text('正解です',exact=True).count()==len(course['units'][unit-1]['questions'])
        page.get_by_role('button',name='もう一度解く',exact=True).click()
        assert page.locator('input[type=radio]:checked').count()==0
        if unit<5:page.get_by_role('button',name='次のUnitへ →',exact=True).click()
    page.get_by_label('観察した違いと、その理由を書いてください。').fill('空気が入れかわることで、酸素が入ってくるからです。')
    page.get_by_role('button',name='説明例と見直すポイントを見る').click()
    expect(page.get_by_text('観察した違いを書いた？',exact=True)).to_be_visible()
    page.get_by_role('button',name='先生に聞く',exact=False).click()
    page.get_by_label('先生への質問（音声の認識結果も確認できます）').fill('観察と考察の違いは？')
    page.get_by_role('button',name='質問を送る',exact=True).click()
    expect(page.get_by_text('観察したことを比べましょう。',exact=True)).to_be_visible()
    assert requests[-1]['unit']==5 and requests[-1]['stage']=='assessment'
    page.get_by_role('button',name='チャットを閉じる').click()
    page.set_viewport_size({'width':390,'height':844})
    page.get_by_role('button',name='単元の案内へ',exact=True).click()
    page.get_by_role('button',name='ユニット一覧を開く').click()
    page.get_by_role('navigation').get_by_role('button',name='Unit 2 空気は何の集まり？',exact=False).click()
    assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
    page.screenshot(path='.local/combustion-mobile.png',full_page=True)
    page.emulate_media(reduced_motion='reduce')
    assert not errors,errors
    browser.close()
    print('PASS: 5 Units, interactions, feedback, science chat scope, mobile layout')
