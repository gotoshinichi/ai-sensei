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
 errors=[];requests=[]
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
   if c['slug']=='pendulum':
    page.get_by_role('button',name='再生',exact=True).click()
    page.wait_for_timeout(180)
    page.get_by_role('button',name='一時停止',exact=True).click()
   if c['slug']=='dissolving' and n==2:
    page.get_by_role('button',name='25 g',exact=True).click()
    expect(page.locator('.g5s-results')).to_contain_text('7 g')
   if c['slug']=='dissolving' and n==3:
    page.get_by_role('button',name='ミョウバン',exact=True).click()
    page.get_by_role('button',name='40℃',exact=True).click()
    expect(page.locator('.g5s-results')).to_contain_text('12 g')
   if c['slug']=='dissolving' and n==4:
    page.get_by_role('button',name='水を蒸発させる',exact=True).click()
    # Every dissolved-component mark must remain within the drawn liquid.
    assert page.locator('.g5s-figure .g5s-svg').nth(1).evaluate('svg => [...svg.querySelectorAll("circle")].every(c => Number(c.getAttribute("cy")) > 155 && Number(c.getAttribute("cy")) < 231)')
    page.locator('.g5s-figure').first.screenshot(style='.chat-fab,.curriculum-return{visibility:hidden}',path='.local/g5-science/evaporation.png')
    page.get_by_role('button',name='冷やす',exact=True).click()
   if c['slug']=='electromagnet' and n==2:
    page.get_by_role('button',name='スイッチを入れる',exact=True).click()
    expect(page.get_by_role('status')).to_contain_text('左端がN極')
    page.get_by_role('button',name='乾電池の向きを逆にする',exact=True).click()
    expect(page.get_by_role('status')).to_contain_text('左端がS極')
   if c['slug']=='electromagnet' and n==4:
    expect(page.get_by_role('button',name='右へ運ぶ',exact=True)).to_be_disabled()
    for name in ('持ち上げる','右へ運ぶ','切って放す'):page.get_by_role('button',name=name,exact=True).click()
    expect(page.get_by_role('status')).to_contain_text('箱に運べました')
   for width in (1280,390):
    page.set_viewport_size({'width':width,'height':900})
    assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),(c['slug'],n,width,'reading')
    page.locator('.g5s-figure').first.screenshot(style=".chat-fab,.curriculum-return{visibility:hidden}",path=f'.local/g5-science/{c["slug"]}-{n}-reading-{width}.png')
   page.get_by_role('button',name='より深く学ぼうへ →',exact=True).click()
   expect(page.locator('.science-reference-page')).to_be_visible()
   page.wait_for_function('window.scrollY < 50')
   for width in (1280,390):
    page.set_viewport_size({'width':width,'height':900})
    assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),(c['slug'],n,width,'reference')
    page.locator('.g5s-figure').first.screenshot(style=".chat-fab,.curriculum-return{visibility:hidden}",path=f'.local/g5-science/{c["slug"]}-{n}-reference-{width}.png')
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
    page.locator('#g5s-writing').fill('条件をそろえて確かめます。')
    page.get_by_role('button',name='説明例と見直すポイントを見る',exact=True).click()
    expect(page.get_by_text(c['writing']['example'],exact=True)).to_be_visible()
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
 for route in ('science/course/dissolving/unit/99','science/course/fish/unit/1'):
  page.goto(BASE+'/grade5#'+route)
  expect(page.get_by_role('status')).to_contain_text('その単元は見つかりませんでした')
 assert not errors,errors
 browser.close()
 print('PASS: 12 Units, diagrams at 1280/390, interactive models, all stages, grading, writing, review state, AI scope, invalid URLs')
