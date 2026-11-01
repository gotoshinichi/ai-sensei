"""Mocked API browser regression for solutions. Start Web on 3101 first."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

course=json.loads(Path('content/courses/science-grade6-solutions/v1/course.json').read_text(encoding='utf-8'))
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[]
    requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def api(route):
        path=route.request.url
        if path.endswith('/auth/me'): data={'enabled':False,'authenticated':False,'email':None}
        elif path.endswith('/health'): data={'mode':'mock','chat_ready':True,'audio_ready':False}
        else:
            body=route.request.post_data_json
            requests.append(body)
            assert body['subject_id']=='science' and body['topic']=='solutions'
            assert 'values' not in body
            data={'conversation_id':'00000000-0000-4000-8000-000000000001','answer':'赤と青の両方の変化を比べましょう。','response_id':'00000000-0000-4000-8000-000000000002'}
        route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
    page.route('**/api/**',api)
    page.goto(os.environ.get('SCIENCE_TEST_URL','http://127.0.0.1:3101'))
    page.get_by_role('button',name='理科の単元を選ぶ',exact=False).click()
    page.locator('.science-topic').filter(has_text='水よう液の性質').click()
    expect(page.get_by_role('heading',name='見た目は同じ。中身はどう違う？')).to_be_visible()
    page.screenshot(path='.local/solutions-introduction.png',full_page=True)
    page.get_by_role('button',name='参考：原子・分子の世界を見てみる',exact=True).click()
    expect(page.get_by_role('heading',name=course['particleGuide']['title'],exact=True)).to_be_visible()
    for i,stage in enumerate(course['particleGuide']['stages']):
        page.get_by_role('button',name=stage['title'],exact=True).click()
        expect(page.get_by_role('status')).to_have_text(stage['takeaway'])
        expect(page.locator('.particle-picture')).to_be_visible()
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        page.screenshot(path=f'.local/particles-{i}.png',full_page=True)
        page.set_viewport_size({'width':1280,'height':900})
    page.get_by_role('button',name='← 教材に戻る',exact=True).click()
    page.get_by_role('button',name='Unit 1から学ぶ',exact=False).click()
    for n,unit in enumerate(course['units'],1):
        page.locator('.combustion-reference summary').click()
        expect(page.get_by_text(unit['reference']['text'],exact=True)).to_be_visible()
        if n==1:
            expect(page.locator('.solutions-definition')).to_contain_text(course['definition'])
            expect(page.locator('.solutions-dissolved')).to_be_visible()
            expect(page.get_by_text(unit['reference']['sections'][0]['text'],exact=True)).to_be_visible()
        if n==3:
            table=page.get_by_role('table')
            for sample in course['samples']:expect(table).to_contain_text(sample['name'])
            expect(page.locator('.solutions-ph')).to_be_visible()
        if n==4:expect(page.locator('.solutions-reaction')).to_contain_text(course['reaction']['words'])
        if n in (1,2,3,4,5):
            page.set_viewport_size({'width':390,'height':844})
            assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            page.screenshot(path=f'.local/solutions-revised-reading-{n}.png',full_page=True)
            page.set_viewport_size({'width':1280,'height':900})
        page.get_by_role('button',name='さわってみよう →',exact=True).click()
        page.wait_for_function('window.scrollY < 50')
        if n==1:
            marker=page.locator('.solutions-salt-marker').first
            start_y=float(marker.get_attribute('y'))
            for value in ('0','50','100'):
                page.get_by_role('slider').fill(value)
                expect(page.locator('.solutions-salt-marker')).to_have_count(12)
                if value=='50': assert float(marker.get_attribute('y'))>start_y
                if value=='100': expect(page.locator('.solutions-water-level')).to_have_attribute('height','0')
                page.screenshot(path=f'.local/solutions-salt-{value}.png',full_page=True)
            page.get_by_role('slider').fill('0')
        if n==4:
            for progress,ions in [('0',0),('50',3),('100',6)]:
                page.get_by_role('slider').fill(progress)
                expect(page.locator('.solutions-al-ion')).to_have_count(ions)
                expect(page.locator('.solutions-al-metal')).to_have_count(6-ions)
                expect(page.locator('.solutions-hydrogen')).to_have_count(1 if progress=='50' else 0)
            page.get_by_role('slider').fill('0')
        if n in (1,2,4):
            page.get_by_role('button',name='観察を再生',exact=True).click()
            page.get_by_role('button',name='一時停止',exact=True).click()
            page.get_by_role('slider').fill('100')
            expect(page.get_by_role('status')).to_contain_text({1:'白い固体',2:'二酸化炭素',4:'見えなくなりました'}[n])
            if n in (1,4):
                page.get_by_role('button',name='蒸留水' if n==1 else '水',exact=True).click()
                expect(page.get_by_role('slider')).to_have_value('0')
                page.get_by_role('slider').fill('100')
                expect(page.get_by_role('status')).to_contain_text('ほとんど残りません' if n==1 else '目立った変化')
        if n==3:
            for sample in course['samples']:
                page.get_by_role('combobox').select_option(sample['id'])
                assert page.locator('.solutions-litmus-result').count()==0
                page.get_by_role('button',name='リトマス紙の結果を見る').click()
                expect(page.locator('.solutions-litmus-result')).to_contain_text(sample['kind'])
                papers=page.locator('.solutions-litmus-result .solutions-paper')
                assert papers.nth(1).inner_text()==sample['red']
                assert papers.nth(3).inner_text()==sample['blue']
            page.get_by_role('combobox').select_option('lime')
            page.get_by_role('button',name='リトマス紙の結果を見る').click()
            page.screenshot(path='.local/solutions-litmus.png',full_page=True)
        if n==5:
            for item in course['changeComparison']:
                page.get_by_role('button',name=item['name'],exact=True).click()
                expect(page.get_by_role('status')).to_have_text(item['newSubstance'])
        if n==6:
            expect(page.get_by_role('button',name='答えと理由を見る',exact=True)).to_be_disabled()
            for item in course['evidence']:
                card=page.locator('.solutions-observation-card').filter(has=page.get_by_role('heading',name='液'+item['label']+'の観察カード',exact=True))
                assert card.locator('svg').count()==0
                for method in course['evidenceMethods']:
                    card.get_by_role('button',name=method['name'],exact=True).click()
                    expect(card.get_by_role('status')).to_have_text(item['results'][method['id']])
                    if method['id']=='litmus': expect(card.locator('.solutions-litmus-result')).to_be_visible()
                    else: assert card.locator('svg').count()>0
                    expect(page.locator('.solutions-evidence-table')).to_contain_text(item['results'][method['id']])
            expect(page.locator('.solutions-evidence-table')).not_to_contain_text('未観察')
            page.get_by_role('button',name='答えと理由を見る',exact=True).click()
            for item in course['evidence']:
                expect(page.get_by_role('heading',name='液'+item['label']+'は'+item['answer'],exact=True)).to_be_visible()
            page.set_viewport_size({'width':390,'height':844})
            page.screenshot(path='.local/solutions-all-evidence.png',full_page=True)
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        if n in (2,3,5):page.screenshot(path=f'.local/solutions-mobile-{n}.png',full_page=True)
        page.set_viewport_size({'width':1280,'height':900})
        page.get_by_role('button',name='練習問題へ →',exact=True).click()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        assert page.get_by_text('未回答',exact=True).count()==len(unit['questions'])
        for q,field in zip(unit['questions'],page.locator('fieldset').all()):
            field.get_by_role('radio').nth((q['answer']+1)%4).check()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        assert page.get_by_text('もう一度考えてみよう',exact=True).count()==len(unit['questions'])
        for q,field in zip(unit['questions'],page.locator('fieldset').all()):field.get_by_role('radio').nth(q['answer']).check()
        page.get_by_role('button',name='答え合わせ',exact=True).click()
        assert page.get_by_text('正解です',exact=True).count()==len(unit['questions'])
        page.get_by_role('button',name='もう一度解く',exact=True).click()
        assert page.locator('input[type=radio]:checked').count()==0
        if n<len(course['units']):page.get_by_role('button',name='次のUnitへ →',exact=True).click()
    page.get_by_label(course['writing']['prompt']).fill('リトマス紙の変化と、出てきた気体の性質から考えました。')
    page.get_by_role('button',name='説明例と見直すポイントを見る').click()
    expect(page.get_by_text(course['writing']['example'],exact=True)).to_be_visible()
    page.get_by_role('button',name='先生に聞く',exact=False).click()
    page.get_by_label('先生への質問（音声の認識結果も確認できます）').fill('リトマス紙をどう使うの？')
    page.get_by_role('button',name='質問を送る',exact=True).click()
    expect(page.get_by_text('赤と青の両方の変化を比べましょう。',exact=True)).to_be_visible()
    assert requests[-1]['unit']==6 and requests[-1]['stage']=='assessment'
    page.get_by_role('button',name='チャットを閉じる').click()
    page.set_viewport_size({'width':390,'height':844})
    page.get_by_role('button',name='単元の案内へ',exact=True).click()
    page.get_by_role('button',name='ユニット一覧を開く').click()
    page.get_by_role('navigation').get_by_role('button',name='Unit 3',exact=False).click()
    expect(page.get_by_role('heading',name='リトマス紙で仲間分け')).to_be_visible()
    page.get_by_role('button',name='← 理科の単元一覧').click()
    expect(page.locator('.science-topic').filter(has_text='水よう液の性質')).to_contain_text('6 Units')
    assert not errors,errors
    browser.close()
    print('PASS: 6 Units, all litmus samples, animations, 24 questions, writing, chat scope and mobile')
