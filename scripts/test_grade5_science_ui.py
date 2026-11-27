"""Grade 5 science: real browser, mocked API; no external AI calls."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
BASE=os.environ.get('GRADE_TEST_URL','http://127.0.0.1:3100').rstrip('/')
courses=[json.loads(p.read_text(encoding='utf-8')) for p in sorted(Path('content/courses/science-grade5').glob('*/v1/course.json'))]
bank=json.loads(Path('content/reviews/science-grade5.json').read_text(encoding='utf-8'))
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,channel=os.environ.get('PLAYWRIGHT_CHANNEL') or None)
 page=browser.new_page(viewport={'width':1280,'height':900})
 errors=[];requests=[];writing_attempts=set()
 page.on('pageerror',lambda e:errors.append(str(e)))
 def api(route):
  path=route.request.url
  if path.endswith('/auth/me'): data={'enabled':False,'authenticated':False,'email':None}
  elif path.endswith('/health'): data={'mode':'mock','chat_ready':True,'audio_ready':False}
  elif route.request.method=='POST':
   body=route.request.post_data_json;requests.append(body)
   assert body['grade_id']=='grade5' and body['subject_id']=='science'
   assert body['topic'] in {c['topic'] for c in courses}
   for key in ('values','answers','questions','writing'): assert key not in body
   data={'conversation_id':'00000000-0000-4000-8000-000000000001','answer':'条件を一つずつ比べましょう。','response_id':'00000000-0000-4000-8000-000000000002'}
   if path.endswith('/writing-feedback') and body['topic'] not in writing_attempts:
    writing_attempts.add(body['topic'])
    route.fulfill(status=503,content_type='application/json',body=json.dumps({'detail':'添削を取得できませんでした。もう一度試してください。'}))
    return
   if path.endswith('/writing-feedback'): data={'mode':'openai','feedback':'よく説明できた点：条件に着目しています。直すとよい点：理由も加えましょう。'}
  else: data={}
  route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
 page.route('**/api/**',api)
 Path('.local/g5-science').mkdir(exist_ok=True)
 for c in courses:
  page.goto(BASE+'/grade5#science/course/'+c['slug'])
  expect(page.locator('.unit-card')).to_have_count(4)
  for n,u in enumerate(c['units'],1):
   page.goto(BASE+f"/grade5#science/course/{c['slug']}/unit/{n}")
   expect(page.get_by_role('heading',name=u['title'],exact=True)).to_be_visible()
   expect(page.locator('.steps .current')).to_contain_text('読んでみよう')
   assert page.locator('.g5s-svg').count()>=1
   if 'visual' in u:
    for option_index,option in enumerate(u['visual']['options']):
     page.get_by_label('観察する条件・段階',exact=False).select_option(str(option_index))
     expect(page.get_by_role('status')).to_have_text(option['detail'])
     svg=page.locator('.g5s-workbench svg')
     outside=svg.evaluate('svg => {const b=svg.getBoundingClientRect();return [...svg.querySelectorAll("text")].filter(t => {const r=t.getBoundingClientRect();return r.left<b.left-1 || r.right>b.right+1 || r.top<b.top-1 || r.bottom>b.bottom+1}).map(t=>t.textContent)}')
     assert not outside,(c['slug'],n,option_index,outside)
    page.get_by_label('観察する条件・段階',exact=False).select_option('0')
   if c['slug']=='pendulum':
    page.get_by_role('button',name='再生',exact=True).click()
    page.wait_for_timeout(180)
    page.get_by_role('button',name='一時停止',exact=True).click()
   if c['slug']=='dissolving' and n==2:
    page.get_by_label('加える物の重さ',exact=False).select_option('25')
    expect(page.locator('.g5s-results-inline')).to_contain_text('7 g')
   if c['slug']=='dissolving' and n==3:
    page.get_by_label('物の種類',exact=False).select_option('alum')
    page.get_by_label('水の温度',exact=False).select_option('40')
    expect(page.locator('.g5s-results-inline')).to_contain_text('12 g')
    marker=page.locator('[data-selected-point]')
    assert marker.get_attribute('cy')=='163'
    page.get_by_label('水の重さ',exact=False).select_option('100')
    assert marker.get_attribute('cy')=='115'
    expect(page.locator('.g5s-results-inline')).to_contain_text('24 g')
   if c['slug']=='dissolving' and n==4:
    for method,quantity in (('cool',6),('evaporate',9)):
     page.get_by_label('取り出す方法',exact=False).select_option(method)
     expect(page.get_by_role('button',name='② ろ過する',exact=True)).to_be_disabled()
     expect(page.locator('[data-recovery-stage]')).to_have_attribute('data-recovery-stage','0')
     page.get_by_role('button',name='① 結晶を出す',exact=True).click()
     expect(page.locator('[data-crystal]')).to_have_count(4)
     expect(page.get_by_role('status')).to_contain_text(f'{quantity} gが結晶')
     page.locator('.g5s-figure').first.screenshot(style='.chat-fab,.curriculum-return{visibility:hidden}',path=f'.local/g5-science/{method}-crystals.png')
     page.get_by_role('button',name='② ろ過する',exact=True).click()
     expect(page.locator('[data-filter-crystal]')).to_have_count(3)
     expect(page.locator('[data-filtrate-solute]')).to_have_count(6)
     expect(page.get_by_role('status')).to_contain_text(f'通った液にも{quantity} g')
     page.locator('.g5s-figure').first.screenshot(style='.chat-fab,.curriculum-return{visibility:hidden}',path=f'.local/g5-science/{method}-filtered.png')
    page.get_by_role('button',name='最初に戻す',exact=True).click()
    expect(page.get_by_role('button',name='② ろ過する',exact=True)).to_be_disabled()
    page.get_by_role('button',name='① 結晶を出す',exact=True).click()
    page.get_by_role('button',name='② ろ過する',exact=True).click()
   if c['slug']=='electromagnet' and n==2:
    page.get_by_role('button',name='スイッチを入れる',exact=True).click()
    expect(page.get_by_role('status')).to_contain_text('左端がN極')
    page.get_by_role('button',name='乾電池の向きを逆にする',exact=True).click()
    expect(page.get_by_role('status')).to_contain_text('左端がS極')
   if c['slug']=='electromagnet' and n==4:
    expect(page.get_by_role('button',name='右へ運ぶ',exact=True)).to_be_disabled()
    for name in ('持ち上げる','右へ運ぶ','切って放す'):page.get_by_role('button',name=name,exact=True).click()
    expect(page.get_by_role('status')).to_contain_text('箱に運べました')
   for width,height in ((1280,800),(390,844),(360,740)):
    page.set_viewport_size({'width':width,'height':height})
    assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),(c['slug'],n,width,'reading')
    bench=page.locator('.g5s-workbench')
    box=bench.bounding_box()
    assert box['height'] <= height-140,(c['slug'],n,width,box)
    bench.evaluate('el => window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - 130)')
    box=bench.bounding_box()
    assert box['y'] >= 120 and box['y']+box['height'] <= height,(c['slug'],n,width,box)
    page.locator('.g5s-figure').first.screenshot(style=".chat-fab,.curriculum-return{visibility:hidden}",path=f'.local/g5-science/{c["slug"]}-{n}-reading-{width}.png')
   page.get_by_role('button',name='より深く学ぼうへ →',exact=True).click()
   expect(page.locator('.science-reference-page')).to_be_visible()
   expect(page.get_by_text('問いへの答え',exact=True)).to_have_count(len(u['furtherReading']['sections']))
   page.wait_for_function('window.scrollY < 50')
   for width in (1280,390):
    page.set_viewport_size({'width':width,'height':900})
    assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),(c['slug'],n,width,'reference')
    page.locator('.g5s-figure').first.screenshot(style=".chat-fab,.curriculum-return{visibility:hidden}",path=f'.local/g5-science/{c["slug"]}-{n}-reference-{width}.png')
    if c['slug']=='dissolving' and n==2:
     expect(page.locator('[data-molecular]')).to_have_count(3)
     assert '満員' not in page.locator('.science-reference-page').inner_text()
     for kind in ('hydration','diffusion','insoluble'):
      figure=page.locator(f'[data-molecular="{kind}"]')
      assert figure.locator('svg').evaluate('svg => {const b=svg.getBoundingClientRect();return [...svg.querySelectorAll("text")].every(t => {const r=t.getBoundingClientRect();return r.left>=b.left-1 && r.right<=b.right+1 && r.top>=b.top-1 && r.bottom<=b.bottom+1})}'),kind
      figure.screenshot(path=f'.local/g5-science/{kind}-{width}.png')
   if n==1:
    page.evaluate('window.scrollTo(0,0)')
    page.screenshot(path=f'.local/g5-science/{c["slug"]}-reference-page-390.png',full_page=True)
    fab=page.locator('.chat-fab svg').bounding_box()
    assert fab and fab['width']<=24 and fab['height']<=24, fab
    page.get_by_role('button',name='先生に聞く',exact=False).click()
    page.get_by_role('textbox',name='先生への質問',exact=False).fill('この図の条件のそろえ方を教えてください。')
    page.get_by_role('button',name='質問を送る',exact=True).click()
    expect(page.get_by_text('条件を一つずつ比べましょう。',exact=True)).to_be_visible()
    assert requests[-1]['stage']=='reference' and requests[-1]['unit']==1
    page.get_by_role('button',name='チャットを閉じる',exact=True).click()
   page.get_by_role('button',name='練習問題へ →',exact=True).click()
   page.get_by_role('button',name='答え合わせ',exact=True).click()
   expect(page.get_by_role('status')).to_contain_text('未回答 3問')
   for q in u['questions']:page.locator(f'input[name="{q["id"]}"]').nth(q['answer']).check()
   page.get_by_role('button',name='答え合わせ',exact=True).click()
   expect(page.get_by_role('status')).to_contain_text('3問中 3問正解')
   if n==4:
    expect(page.get_by_text(c['units'][-1]['writingTasks'][0]['prompt'],exact=True)).to_be_visible()
    draft=page.locator('#writing-4-introduction-challenge')
    draft.fill('条件をそろえて確かめます。')
    page.get_by_role('button',name='説明を送ってAI添削を見る',exact=True).click()
    expect(page.locator('.word-question [role=alert]')).to_contain_text('もう一度試してください')
    expect(draft).to_have_value('条件をそろえて確かめます。')
    page.get_by_role('button',name='説明を送ってAI添削を見る',exact=True).click()
    expect(page.get_by_role('heading',name='AI先生からの添削')).to_be_visible()
    assert requests[-1]=={'grade_id':'grade5','subject_id':'science','topic':c['topic'],'unit':4,'task_id':'introduction-challenge','text':'条件をそろえて確かめます。'}
    expect(draft).to_have_value('条件をそろえて確かめます。')
   page.locator('.steps button').nth(0).click()
   page.locator('.steps button').nth(2).click()
   assert page.locator('input:checked').count()==0
   page.set_viewport_size({'width':1280,'height':900})
 page.goto(BASE+'/grade5#science/review/A')
 expect(page.locator('.unit-card')).to_have_count(3)
 page.locator('.unit-card').first.click()
 page.get_by_role('button',name='答え合わせ',exact=True).click()
 expect(page.get_by_role('status')).to_contain_text('未回答 10問')
 first=page.locator('input[type=radio]').first
 first_id=first.get_attribute('name');first.check()
 page.get_by_role('button',name='次のセットへ →',exact=True).click()
 page.get_by_role('button',name='← 前のセット',exact=True).click()
 expect(page.locator(f'input[name="{first_id}"]').first).to_be_checked()
 page.get_by_role('button',name='答え合わせ',exact=True).click()
 page.get_by_role('button',name='問を解き直す',exact=False).click()
 expect(page.get_by_role('heading',name='間違い・未回答の解き直し',exact=False)).to_be_visible()
 page.get_by_role('combobox').select_option('ふりこの運動')
 expect(page.locator('.unit-card')).to_have_count(1)
 page.locator('.unit-card').first.click()
 for q in bank['questions']:
  if q['category']=='ふりこの運動':page.locator(f'input[name="{q["id"]}"]').nth(q['answer']).check()
 page.get_by_role('button',name='答え合わせ',exact=True).click()
 expect(page.get_by_role('status')).to_contain_text('10問中 10問正解')
 for route in ('science/course/dissolving/unit/99','science/course/unknown/unit/1'):
  page.goto(BASE+'/grade5#'+route)
  expect(page.get_by_role('status')).to_contain_text('その単元は見つかりませんでした')
 for domain,count in (('B',40),('C',30)):
  review=json.loads(Path(f'content/reviews/science-grade5-{domain}.json').read_text(encoding='utf-8'))
  page.goto(BASE+f'/grade5#science/review/{domain}')
  expect(page.get_by_role('heading',name=review['domain']+' まとめの練習問題',exact=True)).to_be_visible()
  expect(page.locator('.unit-card')).to_have_count(count//10)
  page.locator('.unit-card').first.click()
  visible={el.get_attribute('name') for el in page.locator('input[type=radio]').all()}
  for q in review['questions']:
   if q['id'] in visible:page.locator(f'input[name="{q["id"]}"]').nth(q['answer']).check()
  page.get_by_role('button',name='答え合わせ',exact=True).click()
  expect(page.get_by_role('status')).to_contain_text('10問中 10問正解')
  for category in dict.fromkeys(q['category'] for q in review['questions']):
   page.get_by_role('combobox').select_option(category)
   expect(page.locator('.unit-card')).to_have_count(1)
   page.locator('.unit-card').first.click()
   for q in review['questions']:
    if q['category']==category:page.locator(f'input[name="{q["id"]}"]').nth(q['answer']).check()
   page.get_by_role('button',name='答え合わせ',exact=True).click()
   expect(page.get_by_role('status')).to_contain_text('10問中 10問正解')
 assert not errors,errors
 browser.close()
 print('PASS: 40 Units, 3 domain reviews, compact controls and diagrams at 1280/390/360, interactive models, all stages, grading, AI writing retry, review state, AI scope, invalid URLs')
