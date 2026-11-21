"""Focused checks for division, fractions, construction, angles and reference links."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('GRADE_TEST_URL','http://127.0.0.1:3110').rstrip('/')
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,channel=os.environ.get('PLAYWRIGHT_CHANNEL') or None)
    page=browser.new_page(viewport={'width':1280,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/api/**',lambda r:r.fulfill(content_type='application/json',body=json.dumps({'enabled':True,'authenticated':True,'email':'test@example.invalid','mode':'mock'})))
    def unit(topic,n):
        page.goto(f'{BASE}/grade5#math/course/g5-{topic}/unit/{n}')
        expect(page.get_by_role('heading',level=1)).to_be_visible()
    def practice():page.get_by_role('button',name='さわってみよう →',exact=True).click()
    unit('decimal-divide',1);practice()
    expect(page.get_by_role('slider')).to_have_count(0)
    for d,count in [(0.1,100),(1,10),(10,1)]:
        page.get_by_role('button',name=f'{d}でわる',exact=True).click()
        expect(page.locator('[data-division-count]')).to_have_attribute('data-division-count',str(count))
        expect(page.locator('[data-division-piece]')).to_have_count(count)
    unit('decimal-divide',2);practice()
    for value,steps,result in [('0',1,'6'),('1',1,'120'),('2',0,'2.7'),('3',2,'60'),('4',1,'4.2')]:
        page.get_by_role('combobox',name='計算例を選ぶ').select_option(value)
        button=page.get_by_role('button',name='両方を10倍する',exact=True)
        for _ in range(steps):button.click()
        expect(button).to_be_disabled()
        expect(page.locator('.g5-division-method')).to_contain_text('商は'+result+'です')
    unit('decimal-divide',3);practice()
    expect(page.get_by_role('slider')).to_have_count(0)
    expect(page.locator('[data-cut-count]')).to_have_attribute('data-cut-count','13')
    expect(page.locator('[data-cut-remainder]')).to_have_attribute('data-cut-remainder','0.1')
    page.get_by_role('button',name='1本ずつ数える',exact=True).click()
    for i in range(13):
        expect(page.locator('[data-cut-piece]')).to_have_count(i)
        page.get_by_role('button',name='もう1本区切る',exact=True).click()
    expect(page.locator('[data-cut-piece]')).to_have_count(13)
    expect(page.get_by_role('button',name='もう1本区切る',exact=True)).to_be_disabled()
    print('PASS division cases, scaling steps and 13 cuts',flush=True)

    unit('congruence',3);practice()
    for label in ['三つの辺','二辺とその間の角','一辺とその両端の角']:
        page.get_by_role('button',name=label,exact=True).click()
        for i in range(4):
            expect(page.locator('[data-construction-step]')).to_have_attribute('data-construction-step',str(i))
            page.get_by_role('button',name='次の作図手順',exact=True).click()
        expect(page.locator('[data-construction-step]')).to_have_attribute('data-construction-step','4')
        expect(page.locator('.g5-construction-copy')).to_have_attribute('style','opacity: 0.55; transform: translate(0px, 0px);')
    page.get_by_role('button',name='作図を自動再生',exact=True).click()
    expect(page.locator('[data-construction-step]')).to_have_attribute('data-construction-step','4',timeout=8000)
    print('PASS all three construction methods and animation',flush=True)

    unit('angles',2);expect(page.locator('[data-triangle-count]')).to_have_attribute('data-triangle-count','2')
    expect(page.locator('[data-diagonal-count]')).to_have_attribute('data-diagonal-count','1')
    practice()
    for n in (3,4,5,6):
        page.get_by_role('slider').fill(str(n))
        expect(page.locator('[data-triangle-count]')).to_have_attribute('data-triangle-count',str(n-2))
        expect(page.locator('[data-diagonal-count]')).to_have_attribute('data-diagonal-count',str(n-3))
    unit('polygons-circle',2);expect(page.locator('main:visible')).to_contain_text('3 ＜ 円周 ÷ 直径 ＜ 4')

    # Every added reference opens the named course/Unit directly.
    courses=json.loads(Path('content/courses/math-grade5/math-grade5/v1/courses.json').read_text(encoding='utf-8'))
    refs={r['href'] for c in courses for u in c['units'] for r in u['references']}
    expected={
        '/grade5#math/course/g5-integers/unit/3':'約数と公約数',
        '/grade5#math/course/g5-integers/unit/2':'倍数と公倍数',
        '/grade5#math/course/g5-fraction-compare/unit/3':'通分して比べる',
        '/grade6#math/course/fractions/unit/5':'分数でわるって、どういうこと？',
        '/grade6#math/course/circle/unit/2':'円周率πは、どうして約3.14？',
    }
    for href in sorted(refs):
        page.goto(BASE+href)
        if href in expected:expect(page.locator('main:visible')).to_contain_text(expected[href])
        else:expect(page.locator('.course-sidebar')).to_be_visible()
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),href
        for equation in page.locator('.fraction-equation, .pi-equation').all():
            assert equation.evaluate('el=>getComputedStyle(el).flexWrap')=='nowrap'
        for group in page.locator('.calculation-group').all():
            expect(group.locator(':scope > .calculation-row')).to_have_count(1)
        page.set_viewport_size({'width':1280,'height':900})
    # Follow a real anchor and return to verify hash navigation works.
    unit('fraction-compare',2)
    page.get_by_role('link',name='復習：最大公約数と約数',exact=True).click()
    expect(page.get_by_role('heading',level=1)).to_have_text('約数と公約数')
    page.go_back();expect(page.get_by_role('heading',level=1)).to_have_text('約分する')
    print('PASS reference destinations and return navigation',flush=True)

    page.set_viewport_size({'width':390,'height':844})
    for topic,n in [('decimal-divide',3),('fraction-compare',2),('fraction-add',1),('fraction-add',2),('congruence',3),('angles',1),('angles',2),('polygons-circle',2)]:
        unit(topic,n)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),topic
        page.evaluate('window.scrollTo(0,0)')
        page.screenshot(path=f'.local/revision-{topic}-{n}.png',full_page=True)
    assert not errors,errors
    browser.close()
    print('PASS revised mobile illustrations')
