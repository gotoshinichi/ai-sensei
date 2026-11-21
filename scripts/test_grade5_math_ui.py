"""Exercise every grade 5 Unit, grading, labs, review and teacher scope using mocked APIs."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
BASE=os.environ.get('GRADE_TEST_URL','http://127.0.0.1:3102').rstrip('/')
COURSES=json.loads(Path('content/courses/math-grade5/math-grade5/v1/courses.json').read_text(encoding='utf-8'))
def set_lab_value(page,value):
    state=page.locator('[data-place-exponent]')
    multiply=page.locator('[data-multiply-control]')
    stepped=page.locator('[data-lab-step]')
    construction=page.locator('[data-construction-method]')
    if construction.count():
        page.get_by_role('button',name=['三つの辺','二辺とその間の角','一辺とその両端の角'][int(value)],exact=True).click()
    elif stepped.count():
        current=float(stepped.get_attribute('data-lab-step'))
        step=float(stepped.get_attribute('data-lab-step-size'))
        for _ in range(round(abs(value-current)/step)):
            page.get_by_role('button',name='一つ進める' if value>current else '一つ戻す',exact=True).click()
        expect(stepped).to_have_attribute('data-lab-step',f'{value:g}')
    elif multiply.count():
        current=float(multiply.get_attribute('data-multiply-control'))
        label='0.1大きくする' if value>current else '0.1小さくする'
        for _ in range(round(abs(value-current)*10)):
            page.get_by_role('button',name=label,exact=True).click()
        expect(multiply).to_have_attribute('data-multiply-control',f'{value:g}')
    elif state.count():
        current=int(state.get_attribute('data-place-exponent'))
        label='右へ一つ（×10） →' if value>current else '← 左へ一つ（×1/10）'
        for _ in range(abs(int(value)-current)):
            page.get_by_role('button',name=label,exact=True).click()
        expect(state).to_have_attribute('data-place-exponent',str(value))
    else:
        page.get_by_role('slider').fill(str(value))

def check_bags(figure,n):
    expect(figure.locator('[data-equal-bag]')).to_have_count(n)
    for color,total in [('red',12),('blue',18)]:
        expect(figure.locator(f'[data-ball-color="{color}"]')).to_have_count(total)
        for bag in figure.locator('[data-equal-bag]').all():
            expect(bag.locator(f'[data-ball-color="{color}"]')).to_have_count(total//n)
        expect(figure.locator(f'[data-remainder] [data-ball-color="{color}"]')).to_have_count(total%n)

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,channel=os.environ.get('PLAYWRIGHT_CHANNEL') or None)
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[];sent=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def api(route):
        url=route.request.url
        if url.endswith('/auth/me'):data={'enabled':True,'authenticated':True,'email':'test@example.invalid'}
        elif url.endswith('/health'):data={'mode':'mock','chat_ready':True,'audio_ready':False}
        elif url.endswith('/writing-feedback'):
            sent.append(route.request.post_data_json)
            route.fulfill(status=503,content_type='application/json',body=json.dumps({'detail':'テスト用：接続できません。'}));return
        elif url.endswith('/chat'):
            sent.append(route.request.post_data_json)
            data={'answer':'テスト用のヒントです。','conversation_id':'12345678-1234-4234-8234-123456789abc','response_id':'test-response'}
        else:
            if route.request.method=='POST':sent.append(route.request.post_data_json)
            data={'conversation_id':'12345678-1234-4234-8234-123456789abc'}
        route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
    page.route('**/api/**',api)
    for c in COURSES:
        page.goto(BASE+'/grade5#math/course/'+c['topic'])
        expect(page.get_by_role('heading',name=c['introduction']['title'],exact=True)).to_be_visible()
        expect(page.locator('.course-sidebar-brand')).to_contain_text('小学5年生')
        expect(page.locator('.unit-card')).to_have_count(len(c['units']))
        for i,u in enumerate(c['units']):
            page.locator('.course-unit-link').nth(i+1).click()
            expect(page.get_by_role('heading',level=1)).to_have_text(u['title'])
            expect(page.locator('.g5-diagram svg').first).to_be_visible()
            if u['lab']['kind']=='multiply':
                expect(page.locator('[data-multiply-factor]')).to_have_count(1)
                assert '半分' not in page.locator('main').inner_text()
                assert '240 + 120' not in page.locator('main').inner_text()
                if i==0:
                    page.set_viewport_size({'width':390,'height':844})
                    page.evaluate('window.scrollTo(0, 0)')
                    page.screenshot(path='.local/g5-multiply-reading-mobile.png',full_page=True)
                    page.set_viewport_size({'width':1280,'height':900})
            if c['topic']=='g5-fraction-meaning' and i==1:
                expect(page.locator('.g5-diagram')).to_contain_text('1/2')
                expect(page.locator('main')).to_contain_text('半分')
            if u['lab']['kind']=='place-step':
                for shift,point in [(-1,'234'),(1,'386')]:
                    figure=page.locator(f'[data-decimal-shift="{shift}"]')
                    expect(figure.locator('[data-decimal-point="before"]')).to_have_attribute('cx','310')
                    expect(figure.locator('[data-decimal-point="after"]')).to_have_attribute('cx',point)
                assert '÷' not in page.locator('main').inner_text()
                page.set_viewport_size({'width':390,'height':844})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.evaluate('window.scrollTo(0, 0)')
                page.screenshot(path='.local/g5-place-step-reading-mobile.png',full_page=True)
                page.set_viewport_size({'width':1280,'height':900})
            if u['lab']['kind']=='divisors':
                for bags in (2,3,4,6,5):
                    check_bags(page.locator(f'[data-bag-scenario="{bags}"]'),bags)
                expect(page.get_by_text('12と18の最大公約数は6です。',exact=False)).to_be_visible()
                page.set_viewport_size({'width':390,'height':844})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.locator('[data-bag-scenario="4"]').screenshot(path='.local/g5-divisors-reading-4-mobile.png',style='.curriculum-return, .chat-fab { visibility: hidden !important; }')
                page.locator('[data-bag-scenario="6"]').screenshot(path='.local/g5-divisors-reading-6-mobile.png',style='.curriculum-return, .chat-fab { visibility: hidden !important; }')
                page.set_viewport_size({'width':1280,'height':900})
            if u['lab']['kind']=='multiples':
                expect(page.locator('[data-common-minute="12"]')).to_have_count(1)
                expect(page.locator('[data-common-minute="24"]')).to_have_count(1)
                page.set_viewport_size({'width':390,'height':844})
                page.evaluate('window.scrollTo(0, 0)')
                page.screenshot(path='.local/g5-multiples-reading-mobile.png',full_page=True)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.set_viewport_size({'width':1280,'height':900})
            page.get_by_role('button',name='さわってみよう →',exact=True).click()
            expect(page.get_by_role('heading',name='条件を変えて確かめよう')).to_be_visible()
            slider=page.get_by_role('slider')
            if u['lab']['kind']=='multiply':
                expect(slider).to_have_count(0)
                for tenth in range(1,21):
                    set_lab_value(page,tenth/10)
                    expect(page.locator('[data-tenth-filled="true"]')).to_have_count(tenth)
                expect(page.get_by_role('button',name='0.1大きくする',exact=True)).to_be_disabled()
                set_lab_value(page,0.1)
                expect(page.get_by_role('button',name='0.1小さくする',exact=True)).to_be_disabled()
                for value in (0.2,1,1.5):
                    page.get_by_role('button',name=f'{value}個分にする',exact=True).click()
                    expect(page.locator('[data-multiply-control]')).to_have_attribute('data-multiply-control',str(value))
                page.get_by_role('button',name='最初の条件に戻す',exact=True).click()
                expect(page.locator('[data-multiply-control]')).to_have_attribute('data-multiply-control',str(u['lab']['initial']))
                page.set_viewport_size({'width':390,'height':844})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.evaluate('window.scrollTo(0, 0)')
                page.screenshot(path=f'.local/g5-multiply-u{i+1}-mobile.png',full_page=True)
                page.set_viewport_size({'width':1280,'height':900})
            if u['lab']['kind'] in ('place','place-step'):
                expect(slider).to_have_count(0)
                for value in range(u['lab']['min'],u['lab']['max']+1):
                    set_lab_value(page,value)
                expect(page.get_by_role('button',name='右へ一つ（×10） →',exact=True)).to_be_disabled()
                set_lab_value(page,u['lab']['min'])
                expect(page.get_by_role('button',name='← 左へ一つ（×1/10）',exact=True)).to_be_disabled()
                page.get_by_role('button',name='最初の条件に戻す',exact=True).click()
                expect(page.locator('[data-place-exponent]')).to_have_attribute('data-place-exponent',str(u['lab']['initial']))
            if u['lab']['kind']=='place-step':
                for label,shift,answer in [('右へ一つ（×10） →',1,'3240'),('← 左へ一つ（×1/10）',0,'324'),('← 左へ一つ（×1/10）',-1,'32.4')]:
                    page.get_by_role('button',name=label,exact=True).click()
                    expect(page.locator(f'[data-decimal-shift="{shift}"]')).to_contain_text('答え：'+answer)
                expect(page.get_by_role('button',name='← 左へ一つ（×1/10）',exact=True)).to_be_disabled()
                assert '÷' not in page.locator('main').inner_text()
                page.set_viewport_size({'width':390,'height':844})
                page.evaluate('window.scrollTo(0, 0)')
                page.screenshot(path='.local/g5-place-step-lab-mobile.png',full_page=True)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.set_viewport_size({'width':1280,'height':900})
            if u['lab']['kind']=='divisors':
                for bags in range(1,19):
                    slider.fill(str(bags))
                    check_bags(page.locator('.g5-bags'),bags)
                slider.fill('5')
                page.set_viewport_size({'width':390,'height':844})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.locator('.g5-bags').screenshot(path='.local/g5-divisors-lab-5-mobile.png',style='.curriculum-return, .chat-fab { visibility: hidden !important; }')
                page.set_viewport_size({'width':1280,'height':900})
            if u['lab']['kind']=='multiples':
                for minute,common_count in [(0,0),(11,0),(12,1),(23,1),(24,2)]:
                    slider.fill(str(minute))
                    expect(page.locator('[data-common-minute]')).to_have_count(common_count)
                    expect(page.locator('[data-bell-minute]')).to_have_count(minute//4+minute//6)
                page.set_viewport_size({'width':390,'height':844})
                page.locator('.g5-diagram').scroll_into_view_if_needed()
                page.screenshot(path='.local/g5-multiples-lab-mobile.png')
                page.set_viewport_size({'width':1280,'height':900})
            for val in [u['lab']['min'],u['lab']['max']]:
                set_lab_value(page,val)
                assert 'NaN' not in page.locator('main').inner_text()
                assert 'Infinity' not in page.locator('main').inner_text()
            page.get_by_role('button',name='練習問題へ →',exact=True).click()
            expect(page.locator('.fraction-quiz')).to_have_count(3)
            page.get_by_role('button',name='答え合わせ',exact=True).click()
            expect(page.get_by_text('未回答があります。',exact=True)).to_have_count(3)
            for q in u['questions']:
                group=page.locator('input[name="'+q['id']+'"]')
                group.nth(q['options'].index(q['answer'])).check()
                if q.get('expression'):
                    page.locator('input[name="'+q['id']+'-expression"]').nth(q['expressionOptions'].index(q['expression'])).check()
            page.get_by_role('button',name='答え合わせ',exact=True).click()
            expect(page.get_by_text('正解！',exact=True)).to_have_count(3)
            page.get_by_role('button',name='もう一度解く',exact=True).click()
            expect(page.locator('.fraction-quiz input:checked')).to_have_count(0)
        print('PASS course',c['topic'],flush=True)
    # Failed explicit writing submission retains the text and sends only the allowed fields.
    page.locator('.word-question textarea').first.fill('同じ時間あたりの長さで比べます。')
    page.get_by_role('button',name='説明を送ってAI添削を見る').first.click()
    expect(page.locator('.word-question [role=alert]')).to_contain_text('接続できません')
    expect(page.locator('.word-question textarea').first).to_have_value('同じ時間あたりの長さで比べます。')
    assert sent[-1]['grade_id']=='grade5' and 'history' not in sent[-1]
    page.get_by_role('button',name='先生に聞く',exact=False).click()
    page.get_by_role('button',name='ヒントをください',exact=True).click()
    expect(page.get_by_text('テスト用のヒントです。',exact=True)).to_be_visible()
    assert sent[-1]['grade_id']=='grade5' and sent[-1]['stage']=='assessment'
    assert not any(key in sent[-1] for key in ('answers','values','rubric','history'))
    page.get_by_role('button',name='チャットを閉じる').click()
    for domain in 'ABCD':
        page.goto(BASE+'/grade5#math/review/'+domain)
        expect(page.get_by_role('heading',name='まとめの練習問題',exact=True)).to_be_visible()
        page.locator('.unit-card').first.click()
        count=page.locator('.fraction-quiz').count()
        assert 0<count<=10
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        page.get_by_role('button',name=f'間違い・未回答の{count}問を解き直す',exact=True).click()
        expect(page.locator('.fraction-quiz')).to_have_count(count)
        page.get_by_role('button',name='セット全体に戻る',exact=True).click()
        first=page.locator('.fraction-quiz input').first
        first.check();selected=first.get_attribute('name')
        if page.get_by_role('button',name='次のセットへ →',exact=True).count():
            page.get_by_role('button',name='次のセットへ →',exact=True).click()
            page.get_by_role('button',name='← 前のセット',exact=True).click()
            expect(page.locator('input[name="'+selected+'"]:checked')).to_have_count(1)
        page.get_by_role('combobox').select_option(label=COURSES[next(i for i,c in enumerate(COURSES) if c['domain'].startswith(domain))]['title'])
        page.locator('.unit-card').first.click()
        expect(page.locator('.fraction-quiz')).to_have_count(3)
    # Mobile navigation and diagrams, including long text and geometry extremes.
    page.set_viewport_size({'width':390,'height':844})
    for topic in ['g5-decimals','g5-congruence','g5-area','g5-prisms','g5-graphs','g5-average']:
        page.goto(BASE+'/grade5#math/course/'+topic)
        page.get_by_role('button',name='ユニット一覧を開く',exact=True).click()
        page.locator('.course-unit-link').nth(3).click()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),topic
        page.get_by_role('button',name='さわってみよう →',exact=True).click()
        lab=next(c for c in COURSES if c['topic']==topic)['units'][2]['lab']
        set_lab_value(page,lab['max'])
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),topic
        page.evaluate('window.scrollTo(0, 0)')
        page.screenshot(path=f'.local/{topic}-mobile.png',full_page=True)
    assert not errors,errors
    browser.close()
    print('PASS: 21 courses, 63 Units, labs, marking, retry, reviews, teacher scope, mobile')
