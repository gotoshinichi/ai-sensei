"""Run with Web on 3100; APIs are mocked, no external AI requests."""
import json
import os
from pathlib import Path
course=json.loads(Path("content/courses/science-grade6/science-grade6-electricity/v1/course.json").read_text(encoding="utf-8"))
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1280,'height':900})
    page.add_init_script('''
      window.beepEvents=[];
      const NativeAudioContext=window.AudioContext;
      window.AudioContext=class extends NativeAudioContext {
        createOscillator(){const o=super.createOscillator();const start=o.start.bind(o);o.start=(...args)=>{window.beepEvents.push('start');return start(...args)};return o;}
        close(){window.beepEvents.push('close');return super.close();}
      };
    ''')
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
            assert body['subject_id']=='science' and body['topic']=='electricity'
            assert 'values' not in body
            data={'conversation_id':'00000000-0000-4000-8000-000000000001','answer':'観察したことを比べましょう。','response_id':'00000000-0000-4000-8000-000000000002'}
        route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
    page.route('**/api/**',api)
    page.goto(os.environ.get('SCIENCE_TEST_URL', 'http://127.0.0.1:3100/grade6'))
    page.get_by_role('button',name='理科の単元を選ぶ',exact=False).click()
    page.locator('.science-topic').filter(has_text='電気の利用').click()
    cards=page.locator('.unit-card')
    expect(cards).to_have_count(6)
    for i,card in enumerate(cards.all()):
        expect(card.locator('.unit-number')).to_have_text('UNIT '+str(i+1))
        expect(card.locator('h3')).to_have_text(course['units'][i]['title'])
        expect(card.locator('p')).to_have_text(course['units'][i]['goal'])
    page.screenshot(path='.local/electricity-introduction.png',full_page=True)
    page.get_by_role('button',name='Unit 1から学ぶ',exact=False).click()
    for n,unit in enumerate(course['units'],1):
        page.get_by_role('button',name='より深く学ぼうへ →',exact=True).click()
        expect(page.get_by_text(unit['reference']['text'],exact=True)).to_be_visible()
        if n in (1,2,5):
            extra=page.locator('.electric-extra-reference')
            if n==1:
                expect(extra.locator('.electric-reference-card')).to_have_count(5)
                for plant in course['extraReferences']['generate']['plants']:
                    expect(extra.get_by_role('heading',name=plant['name'],exact=True)).to_be_visible()
            if n==2:
                pumped=extra.locator('.electric-pumped')
                expect(pumped.get_by_role('status')).to_contain_text('電気 → ポンプ')
                pumped.get_by_role('button',name='使う（水を流す）',exact=True).click()
                expect(pumped.get_by_role('status')).to_contain_text('水車の運動 → 電気')
                expect(pumped.get_by_role('img')).to_have_attribute('aria-label','上部貯水池の水が水車を回し、軸につながった発電機で電気をつくり、下部貯水池へ流れる')
                pumped.get_by_role('button',name='ためる（くみ上げる）',exact=True).click()
                expect(pumped.get_by_role('status')).to_contain_text('電気 → ポンプ')
            if n==5:
                bits=extra.locator('.electric-bits')
                expect(bits.get_by_role('status')).to_contain_text('00000000')
                for weight in [128,64,32,16,8,4,2,1]:
                    bits.get_by_role('button',name=f'{weight}の位',exact=True).click()
                    expect(bits.get_by_role('status')).to_contain_text(f'ふだんの数：{weight}')
                    bits.get_by_role('button',name=f'{weight}の位',exact=True).click()
                bits.get_by_role('button',name='全部1にする',exact=True).click()
                expect(bits.get_by_role('status')).to_have_text('2進数：11111111 ＝ ふだんの数：255')
                bits.get_by_role('button',name='全部0にする',exact=True).click()
                bits.get_by_role('button',name='8の位',exact=True).click()
                bits.get_by_role('button',name='1の位',exact=True).click()
                expect(bits.get_by_role('status')).to_have_text('2進数：00001001 ＝ ふだんの数：9')
                program=extra.locator('.electric-program-example')
                program.get_by_role('button',name='暗い場面にする',exact=True).click()
                expect(program.get_by_role('status')).to_have_text('暗いので点灯しています。')
                program.get_by_role('button',name='明るい場面にする',exact=True).click()
                expect(program.get_by_role('status')).to_have_text('明るいので消灯しています。')
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        page.screenshot(path=f'.local/electricity-reading-{n}.png',full_page=True)
        if n==2:page.locator('.electric-pumped').screenshot(path='.local/electricity-pumped.png')
        if n==5:
            page.locator('.electric-bits').screenshot(path='.local/electricity-bits.png')
            page.locator('.electric-program-example').screenshot(path='.local/electricity-program.png')
        page.set_viewport_size({'width':1280,'height':900})
        page.get_by_role('button',name='← 読んでみように戻る',exact=True).click()
        page.wait_for_function('window.scrollY < 50')
        if n==1:
            expect(page.locator('.electric-flow-horizontal')).to_be_visible()
            for name,slider in [('手回し発電機','ハンドルを回す速さ'),('光電池','光の強さ')]:
                page.get_by_role('button',name=name,exact=True).click()
                expect(page.get_by_role('button',name='さげる −',exact=True)).to_be_disabled()
                glow=[]
                for level in range(1,4):
                    page.get_by_role('button',name='あげる ＋',exact=True).click()
                    expect(page.get_by_role('slider',name=slider)).to_have_value(str(level))
                    expect(page.locator('.electric-device')).to_have_attribute('data-brightness',str(level))
                    glow.append(float(page.locator('.electric-glow').get_attribute('opacity')))
                    if name=='光電池':
                        expect(page.locator('.solar-scene')).to_have_attribute('data-light-level',str(level))
                        expect(page.locator('.solar-sun')).to_have_attribute('opacity',str(level/3) if level<3 else '1')
                        page.wait_for_timeout(700)
                        page.locator('.electric-generator').screenshot(path=f'.local/solar-level-{level}.png')
                assert glow[0]<glow[1]<glow[2]
                expect(page.get_by_role('button',name='あげる ＋',exact=True)).to_be_disabled()
                page.get_by_role('button',name='さげる −',exact=True).click()
                expect(page.get_by_role('slider',name=slider)).to_have_value('2')
                page.set_viewport_size({'width':390,'height':844})
                assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
                cells=page.locator('.electric-flow-horizontal li').all()
                assert abs(cells[0].bounding_box()['y']-cells[2].bounding_box()['y'])<2
                page.screenshot(path=f'.local/electricity-brightness-{slider}.png',full_page=True)
                page.set_viewport_size({'width':1280,'height':900})
                expect(page.get_by_role('status')).to_contain_text('明かりがついています')
                page.get_by_role('slider',name=slider).fill('0')
                expect(page.get_by_role('status')).to_contain_text('消えています')
                if name=='光電池':
                    expect(page.locator('.solar-scene')).to_have_attribute('data-light-level','0')
                    page.wait_for_timeout(700)
                    page.locator('.electric-generator').screenshot(path='.local/solar-level-0.png')
                    page.emulate_media(reduced_motion='reduce')
                    assert page.locator('.solar-sun').evaluate("e=>getComputedStyle(e).transitionDuration==='0s'")
                    page.emulate_media(reduced_motion='no-preference')
        if n==2:
            expect(page.get_by_role('button',name='ためた電気で点灯')).to_be_disabled()
            page.get_by_role('button',name='発電してためる（＋20）').click()
            expect(page.get_by_role('meter')).to_have_attribute('aria-valuenow','20')
            page.get_by_role('button',name='ためた電気で点灯').click()
            expect(page.get_by_role('status')).to_contain_text('発電を止めても')
            expect(page.get_by_role('meter')).to_have_attribute('aria-valuenow','0',timeout=7000)
            expect(page.get_by_role('button',name='ためた電気で点灯')).to_be_disabled()
            for _ in range(5):page.get_by_role('button',name='発電してためる（＋20）').click()
            expect(page.get_by_role('meter')).to_have_attribute('aria-valuenow','100')
            expect(page.get_by_role('button',name='発電してためる（＋20）')).to_be_disabled()
            page.get_by_role('button',name='最初にもどす',exact=True).click()
            expect(page.get_by_role('meter')).to_have_attribute('aria-valuenow','0')
        if n==3:
            for device in course['devices']:
                page.get_by_role('button',name=device['name'],exact=True).click()
                page.get_by_role('button',name='スイッチを入れる').click()
                expect(page.get_by_role('status')).to_contain_text('電気 → '+device['output'])
                if device['id']=='sound':
                    page.wait_for_function("window.beepEvents.filter(e=>e==='start').length===1")
                    page.wait_for_function("window.beepEvents.includes('close')")
                    page.get_by_role('button',name='もう一度音を鳴らす').click()
                    page.wait_for_function("window.beepEvents.filter(e=>e==='start').length===2")
                page.get_by_role('button',name='スイッチを切る').click()
                if device['id']=='sound':
                    page.wait_for_function("window.beepEvents.filter(e=>e==='close').length===2")
                    expect(page.get_by_role('button',name='もう一度音を鳴らす')).to_be_disabled()
                expect(page.get_by_role('status')).to_contain_text('切れています')
        if n==4:
            page.get_by_role('button',name='同時に点灯して観察').click()
            page.get_by_role('button',name='一時停止').click()
            page.get_by_role('slider').fill('10')
            expect(page.get_by_role('meter',name='豆電球の残量')).to_have_attribute('aria-valuenow','0')
            expect(page.get_by_role('meter',name='LEDの残量')).to_have_attribute('aria-valuenow','60')
            expect(page.get_by_role('status')).to_contain_text('LEDのほうが長く')
            page.get_by_role('slider').fill('25')
            expect(page.get_by_role('status')).to_contain_text('両方とも')
            page.get_by_role('button',name='最初にもどす',exact=True).click()
        if n in (5,6):
            for stored in ([False,True] if n==6 else [False]):
                if n==6:page.get_by_role('checkbox').set_checked(stored)
                for rule in course['rules']:
                    page.get_by_role('combobox').select_option(rule['id'])
                    rows=page.get_by_role('table').locator('tbody tr')
                    for i,(dark,person) in enumerate([(False,False),(False,True),(True,False),(True,True)]):
                        command=rule['id']=='always' or rule['id']=='dark' and dark or rule['id']=='person' and person or rule['id']=='both' and dark and person
                        power=n==5 or not dark or stored
                        expect(rows.nth(i).locator('td').nth(1)).to_have_text('点灯' if command else '消灯')
                        expect(rows.nth(i).locator('td').nth(2)).to_have_text('つく' if command and power else 'つかない（供給なし）' if command else '消える')
            page.get_by_role('combobox').select_option('both')
            page.get_by_role('button',name='暗い場面へ',exact=True).click()
            page.get_by_role('button',name='人がいる場面へ',exact=True).click()
            expect(page.get_by_role('status')).to_have_text('点灯しています。')
            if n==6:
                page.get_by_role('checkbox').uncheck()
                expect(page.get_by_role('status')).to_contain_text('供給がなく')
                page.get_by_role('checkbox').check()
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        page.screenshot(path=f'.local/electricity-lab-{n}.png',full_page=True)
        page.emulate_media(reduced_motion='reduce')
        assert page.locator('.electric-spin').evaluate_all("els=>els.every(e=>getComputedStyle(e).animationName==='none')")
        page.emulate_media(reduced_motion='no-preference')
        page.set_viewport_size({'width':1280,'height':900})
        page.get_by_role('button',name='より深く学ぼうへ →',exact=True).click()
        expect(page.locator('.science-reference-page')).to_be_visible()
        page.get_by_role('button',name='練習問題へ →',exact=True).click()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        expect(page.get_by_text('未回答',exact=True)).to_have_count(4)
        for q,field in zip(unit['questions'],page.locator('fieldset').all()):field.get_by_role('radio').nth((q['answer']+1)%4).check()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        expect(page.get_by_text('もう一度考えてみよう',exact=True)).to_have_count(4)
        for q,field in zip(unit['questions'],page.locator('fieldset').all()):field.get_by_role('radio').nth(q['answer']).check()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        expect(page.get_by_text('正解です',exact=True)).to_have_count(4)
        page.get_by_role('button',name='もう一度解く',exact=True).click()
        assert page.locator('input[type=radio]:checked').count()==0
        if n<6:page.get_by_role('button',name='次のUnitへ →',exact=True).click()
    page.get_by_label(course['writing']['prompt']).fill('昼は光電池で発電し、ためた電気を夜に使います。')
    page.get_by_role('button',name='説明例と見直すポイントを見る').click()
    expect(page.get_by_text(course['writing']['example'],exact=True)).to_be_visible()
    page.get_by_role('button',name='先生に聞く',exact=False).click()
    page.get_by_label('先生への質問（音声の認識結果も確認できます）').fill('なぜ蓄電が必要ですか？')
    page.get_by_role('button',name='質問を送る',exact=True).click()
    expect(page.get_by_text('観察したことを比べましょう。',exact=True)).to_be_visible()
    assert requests[-1]['unit']==6 and requests[-1]['stage']=='assessment'
    page.get_by_role('button',name='チャットを閉じる').click()
    page.get_by_role('button',name='単元の案内へ',exact=True).click()
    expect(page.locator('.unit-card')).to_have_count(6)
    assert not errors,errors
    browser.close()
    print('PASS: electricity 6 Units, 24 questions, generation/storage/conversion/comparison, all program conditions, writing/chat/mobile')
