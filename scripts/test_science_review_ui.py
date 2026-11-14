"""Science domain review regression, with mocked APIs and no paid AI calls."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
domain=os.environ.get('SCIENCE_REVIEW_DOMAIN','A')
bank=next(d for d in json.loads(Path('content/reviews/science-grade6.json').read_text(encoding='utf-8'))['domains'] if d['id']==domain)
questions=bank['questions']
categories=list(dict.fromkeys(q['category'] for q in questions))
buckets={c:[q for q in questions if q['category']==c] for c in categories}
ordered=[buckets[c][i] for i in range(10) for c in categories]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[]; requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def api(route):
        if route.request.url.endswith('/auth/me'): data={'enabled':False,'authenticated':False}
        elif route.request.url.endswith('/health'): data={'mode':'mock','chat_ready':True,'audio_ready':False}
        elif route.request.url.endswith('/chat/open'):
            data={'conversation_id':'00000000-0000-4000-8000-000000000001','messages':[]}
        else:
            body=route.request.post_data_json; requests.append(body)
            assert body['subject_id']=='science' and body['stage']=='assessment'
            assert 'values' not in body
            data={'conversation_id':'00000000-0000-4000-8000-000000000001','answer':'根拠を比べましょう。','response_id':'00000000-0000-4000-8000-000000000002'}
        route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
    page.route('**/api/**',api)
    page.goto(os.environ.get('SCIENCE_TEST_URL','http://127.0.0.1:3101/grade6'))
    page.get_by_role('button',name='理科の単元を選ぶ',exact=False).click()
    for title in ['A 物質とエネルギー','B 生命','C 地球と宇宙']:
        expect(page.get_by_role('heading',name=title,exact=True)).to_be_visible()
    expect(page.locator('.domain-review-card')).to_have_count(3)
    card=page.locator('.domain-review-card').filter(has_text=bank['title'])
    expect(card).to_have_class('science-topic domain-review-card')
    standard=page.locator('.science-topic').first
    assert abs(card.bounding_box()['width']-standard.bounding_box()['width'])<2
    page.screenshot(path='.local/science-menu-review-card.png',full_page=True)
    page.locator('.domain-review-card').filter(has_text=bank['title']).click()
    expect(page.locator('.course-sidebar-brand')).to_contain_text('理科')
    expect(page.locator('.unit-card')).to_have_count(len(questions)//10)
    page.locator('.unit-card').first.click()
    expect(page.locator('fieldset')).to_have_count(10)
    page.get_by_role('button',name='答え合わせ',exact=True).click()
    expect(page.get_by_text('未回答です。',exact=True)).to_have_count(10)
    def answer(q,correct=True):
        field=page.locator('fieldset').filter(has=page.locator('input[name="'+q['id']+'"]'))
        value=q['answer'] if correct else next(v for v in q['options'] if v!=q['answer'])
        field.get_by_role('radio').nth(q['options'].index(value)).check()
    answer(ordered[0]); answer(ordered[1],False)
    page.get_by_role('button',name='答え合わせ',exact=True).click()
    expect(page.get_by_role('heading',name='10問中 1問正解',exact=True)).to_be_visible()
    page.get_by_role('button',name='次のセットへ →',exact=True).click()
    page.get_by_role('button',name='← 前のセット',exact=True).click()
    expect(page.locator('input[type=radio]:checked')).to_have_count(2)
    page.get_by_role('button',name='答え合わせ',exact=True).click()
    page.get_by_role('button',name='間違い・未回答の9問を解き直す',exact=True).click()
    expect(page.locator('fieldset')).to_have_count(9)
    expect(page.locator('input[name="'+ordered[0]['id']+'"]')).to_have_count(0)
    for q in ordered[1:10]: answer(q)
    page.get_by_role('button',name='答え合わせ',exact=True).click()
    expect(page.get_by_role('heading',name='9問中 9問正解',exact=True)).to_be_visible()
    page.get_by_role('button',name='セット全体に戻る',exact=True).click()
    for index in range(len(questions)//10):
        for q in ordered[index*10:(index+1)*10]: answer(q)
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        expect(page.get_by_role('heading',name='10問中 10問正解',exact=True)).to_be_visible()
        if index<len(questions)//10-1:page.get_by_role('button',name='次のセットへ →',exact=True).click()
    for category in categories:
        page.get_by_role('combobox').select_option(category)
        expect(page.locator('.unit-card')).to_have_count(1)
        page.locator('.unit-card').click()
        expect(page.locator('fieldset')).to_have_count(10)
        q=next(q for q in questions if q['category']==category)
        page.get_by_role('button',name='この問題を最初から解く',exact=True).click()
        expect(page.locator('input[type=radio]:checked')).to_have_count(0)
        page.get_by_role('button',name='この単元を先生に聞く',exact=True).first.click()
        page.get_by_label('先生への質問（音声の認識結果も確認できます）').fill('根拠の考え方を教えてください。')
        page.get_by_role('button',name='質問を送る',exact=True).click()
        expect(page.get_by_text('根拠を比べましょう。',exact=True)).to_be_visible()
        assert requests[-1]['topic']==q['topic'] and requests[-1]['unit']==q['unit']
        assert q['prompt'] not in json.dumps(requests[-1],ensure_ascii=False)
        page.get_by_role('button',name='チャットを閉じる').click()
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
    page.locator('fieldset').first.screenshot(path='.local/science-review-question.png')
    page.get_by_role('button',name='練習の案内へ',exact=True).click()
    page.screenshot(path='.local/science-review-introduction.png',full_page=True)
    page.get_by_role('button',name='← 理科の単元一覧',exact=True).click()
    page.locator('.domain-review-card').filter(has_text=bank['title']).click()
    expect(page.get_by_role('combobox')).to_have_value('all')
    page.locator('.unit-card').first.click()
    expect(page.locator('input[type=radio]:checked')).to_have_count(0)
    assert not errors,errors
    browser.close()
    print(f'PASS: science {domain} {len(questions)} questions, mixed/topic sets, grading/retry/persistence/reset, scoped AI, mobile')
