"""Life courses: 16 Units, 64 questions, all observations, references, AI scope, mobile."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[];requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def api(route):
        if route.request.url.endswith('/auth/me'): data={'enabled':False,'authenticated':False}
        elif route.request.url.endswith('/health'): data={'mode':'mock','chat_ready':True,'audio_ready':False}
        elif route.request.url.endswith('/chat/open'): data={'conversation_id':'00000000-0000-4000-8000-000000000001','messages':[]}
        else:
            body=route.request.post_data_json;requests.append(body)
            assert body['subject_id']=='science' and body['stage']=='reference'
            assert 'values' not in body
            data={'conversation_id':'00000000-0000-4000-8000-000000000001','answer':'図の矢印と器官の役割を比べましょう。','response_id':'00000000-0000-4000-8000-000000000002'}
        route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
    page.route('**/api/**',api)
    page.goto(os.environ.get('SCIENCE_TEST_URL','http://127.0.0.1:3101/grade6'))
    page.get_by_role('button',name='理科の単元を選ぶ',exact=False).click()
    topics=os.environ.get('SCIENCE_INQUIRY_TOPICS','plants,body,ecosystem,nature').split(',')
    for topic in topics:
        course=json.loads(Path(f'content/courses/science-grade6/science-grade6-{topic}/v1/course.json').read_text(encoding='utf-8'))
        card=page.locator('.science-topic').filter(has_text=course['title'])
        expect(card).to_contain_text(f'{len(course["units"])} Units');card.click()
        expect(page.locator('.unit-card')).to_have_count(len(course['units']))
        expect(page.locator('.course-sidebar-brand')).to_contain_text('理科')
        page.get_by_role('button',name='Unit 1から学ぶ',exact=False).click()
        for n,unit in enumerate(course['units'],1):
            expect(page.locator('h1')).to_have_text(unit['title'])
            expect(page.locator('.steps button')).to_have_count(3)
            lab=page.locator('.life-activity')
            static=unit['id'] in ['strata','fossils','moon-evidence']
            direct=topic in ['earth','moon'] or unit['id'] in ['decomposers','benefits','water-use','human-impact','action-plan']
            for i,option in enumerate(unit['activity']['options']):
                lab.get_by_role('button',name=option['label'],exact=True).click()
                if not direct and unit['id'] not in ['digestion','circulation']: expect(lab.get_by_role('status')).to_contain_text('予想')
                if unit['id']=='water-path':
                    for j,part in enumerate(['root','stem','leaf']):
                        expect(lab.locator(f'[data-water-part="{part}"]')).to_have_attribute('stroke','#43add6' if i==j else '#b2dfef')
                    expect(lab.locator('[data-water-part="root"] > path')).to_have_count(3)
                    expect(lab.locator('.plant-water-section')).to_have_attribute('data-section',['root','stem','leaf'][i])

                if not direct: lab.get_by_role('button',name='水の動きを再生' if unit['id']=='water-path' else '全体の流れを再生' if unit['id'] in ['digestion','circulation'] else '結果を観察',exact=True).click()
                expect(lab.get_by_role('status')).to_have_text(option['result'])
                if direct and not static:
                    expect(lab.get_by_role('button',name='結果を観察',exact=True)).to_have_count(0)
                    if i==0:
                        page.wait_for_function('Number(document.querySelector(".life-activity input[type=range]").value)>0')
                    lab.get_by_role('button',name='一時停止',exact=True).click()
                    slider=lab.get_by_role('slider')
                    slider.fill('20'); before=lab.locator('svg').first.inner_html()
                    slider.fill('80'); after=lab.locator('svg').first.inner_html()
                    assert before!=after, (topic,unit['id'],i)
                    slider.fill('100')
                    if unit['id']=='decomposers' and i==2:
                        assert all(l>100 for l in lab.locator('.fungal-hyphae path').evaluate_all('(els)=>els.map(e=>e.getTotalLength())'))
                    page.set_viewport_size({'width':390,'height':844})
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                    lab.screenshot(path=f'.local/inquiry-{topic}-{unit["id"]}-{i}.png')
                    page.set_viewport_size({'width':1280,'height':900})
                if static:
                    expect(lab.get_by_role('slider')).to_have_count(0)
                    expect(lab.get_by_role('button',name='一時停止',exact=True)).to_have_count(0)
                    expect(lab.get_by_role('button',name='結果を観察',exact=True)).to_have_count(0)
                if unit['id'] in ['digestion','circulation']:
                    lab.get_by_role('button',name='一時停止',exact=True).click()
                    slider=lab.get_by_role('slider',name='流れの進み具合')
                    slider.fill('25')
                    before=lab.locator('.body-flow-dot').evaluate_all('(els)=>els.map(e=>[e.getAttribute("cx"),e.getAttribute("cy")])')
                    slider.fill('75')
                    after=lab.locator('.body-flow-dot').evaluate_all('(els)=>els.map(e=>[e.getAttribute("cx"),e.getAttribute("cy")])')
                    assert before!=after
                    attr='data-organ' if unit['id']=='digestion' else 'data-route'
                    expect(lab.locator(f'[{attr}="{i}"]')).to_have_attribute('data-selected','true')
                    page.set_viewport_size({'width':390,'height':844})
                    lab.locator('.body-flow-diagram').screenshot(path=f'.local/body-flow-{unit["id"]}-{i}.png')
                    page.set_viewport_size({'width':1280,'height':900})
                if unit['id']=='food-web' and i==2:
                    expect(lab.locator('.food-web-reduced')).to_contain_text('×')
                    expect(lab.locator('.food-web-uncertain')).to_have_attribute('opacity','.3')
                    expect(lab.locator('svg text').filter(has_text='？')).to_have_count(3)
                if unit['id']=='water-path':
                    lab.get_by_role('button',name='一時停止',exact=True).click()
                    lab.get_by_role('slider').fill('50')
                    expect(lab.get_by_role('slider')).to_have_value('50')
                    page.set_viewport_size({'width':390,'height':844})
                    lab.locator('.plant-water-diagram').screenshot(path=f'.local/plant-water-{i}.png')
                    page.set_viewport_size({'width':1280,'height':900})
            page.set_viewport_size({'width':390,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), unit['id']
            lab.screenshot(path=f'.local/life-{topic}-{unit["id"]}.png')
            page.set_viewport_size({'width':1280,'height':900})
            if direct and not static:
                page.emulate_media(reduced_motion='reduce')
                lab.get_by_role('slider').fill('30')
                lab.get_by_role('button',name=unit['activity']['options'][0]['label'],exact=True).click()
                expect(lab.get_by_role('slider')).to_have_value('100')
                expect(lab.get_by_role('button',name='一時停止',exact=True)).to_be_disabled()
                page.emulate_media(reduced_motion='no-preference')
            lab.get_by_role('button',name='最初にもどす',exact=True).click()
            expect(lab.get_by_role('status')).to_contain_text('予想')
            page.get_by_role('button',name='より深く学ぼうへ →',exact=True).click()
            expect(page.locator('.life-reference')).to_contain_text(unit['furtherReading']['title'])
            expect(page.locator('.life-reference svg')).to_have_count(len(unit['furtherReading']['sections']) if topic in ['earth','moon'] else 5)
            if unit['id']=='water-path':
                assert page.locator('.life-reference-flow li').nth(0).locator('[stroke="#43add6"]').count()>0
                assert page.locator('.life-reference-flow li').nth(2).locator('[stroke="#43add6"]').count()>0

            if n==1:
                page.get_by_role('button',name='先生に聞く',exact=False).click()
                page.get_by_label('先生への質問（音声の認識結果も確認できます）').fill('この参考のしくみを教えてください。')
                page.get_by_role('button',name='質問を送る',exact=True).click()
                expect(page.get_by_text('図の矢印と器官の役割を比べましょう。',exact=True)).to_be_visible()
                assert requests[-1]['topic']==topic and requests[-1]['unit']==1
                assert unit['questions'][0]['prompt'] not in json.dumps(requests[-1],ensure_ascii=False)
                page.get_by_role('button',name='チャットを閉じる').click()
            page.set_viewport_size({'width':390,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if topic in ['earth','moon']:
                for fig in page.locator('.earth-deep-diagram').all():
                    fig.screenshot(path=f'.local/deep-{fig.get_attribute("data-diagram")}.png')
                    overflow=fig.evaluate('(svg)=>{const b=svg.getBoundingClientRect();return Array.from(svg.querySelectorAll("text")).filter(t=>{const r=t.getBoundingClientRect();return r.left<b.left-1||r.right>b.right+1}).map(t=>t.textContent)}')
                    assert not overflow, (unit['id'],overflow)
            page.locator('.life-reference').screenshot(path=f'.local/life-reference-{topic}-{unit["id"]}.png')
            page.set_viewport_size({'width':1280,'height':900})
            page.get_by_role('button',name='練習問題へ →',exact=True).click()
            page.get_by_role('button',name='答え合わせ',exact=True).click()
            expect(page.get_by_text('未回答です',exact=True)).to_have_count(len(unit['questions']))
            for q,field in zip(unit['questions'],page.locator('fieldset').all()):field.get_by_role('radio').nth(q['answer']).check()
            page.get_by_role('button',name='答え合わせ',exact=True).click()
            expect(page.get_by_text('正解です',exact=True)).to_have_count(len(unit['questions']))
            page.get_by_role('button',name='もう一度解く',exact=True).click()
            expect(page.locator('input:checked')).to_have_count(0)
            if n<len(course['units']):page.get_by_role('button',name='次のUnitへ →',exact=True).click()
            else:
                page.get_by_label('自分の説明').fill('図の観察から考えました。')
                page.get_by_role('button',name='見直すポイント',exact=True).click()
                expect(page.get_by_text('図や観察のどの事実を根拠にしたか書けましたか。',exact=True)).to_be_visible()
                page.get_by_role('button',name='単元の案内へ',exact=True).click()
                expect(page.locator('.unit-card')).to_have_count(len(course['units']))
        page.get_by_role('button',name='← 理科の単元一覧',exact=True).click()
    assert not errors,errors
    browser.close()
    print(f'PASS: {topics}: all Units, questions, observations/references, AI scope and mobile')
