"""Grade routes regression check. Web on 3100; all APIs mocked."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('GRADE_TEST_URL', 'http://127.0.0.1:3100').rstrip('/')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, channel=os.environ.get('PLAYWRIGHT_CHANNEL') or None)
    page = browser.new_page(viewport={'width': 1280, 'height': 900})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    authenticated = True

    def api(route):
        if route.request.url.endswith('/auth/me'):
            data = {'enabled': True, 'authenticated': authenticated, 'email': 'test@example.invalid'}
        else:
            data = {'mode': 'mock', 'chat_ready': False, 'audio_ready': False}
        route.fulfill(status=200, content_type='application/json', body=json.dumps(data))

    page.route('**/api/**', api)
    for path in ('/', '/grade5', '/grade6'):
        authenticated = False
        page.goto(BASE + path)
        expect(page.get_by_role('link', name='Googleでログイン')).to_be_visible()
        expect(page.locator('.subject-grid')).to_have_count(0)
    authenticated = True
    page.goto(BASE)
    expect(page.locator('.grade-card')).to_have_count(2)
    page.get_by_role('link', name='小学5年生のページへ', exact=False).click()
    expect(page).to_have_url(BASE + '/grade5')
    for subject in ('算数', '理科', '算数と理科の問題集'):
        page.get_by_role('link', name=f'{subject}の入口へ', exact=False).click()
        if subject == '算数':
            expect(page.get_by_role('heading', name='学びたい単元を選ぼう')).to_be_visible()
            expect(page.locator('.curriculum-items button')).to_have_count(25)
            expect(page.locator('.curriculum-items button:enabled')).to_have_count(25)
            for domain in ('A 数と計算', 'B 図形', 'C 変化と関係', 'D データの活用'):
                expect(page.get_by_role('heading', name=domain, exact=True)).to_be_visible()
            expect(page.get_by_role('button', name='数量の関係を表す式 Introduction ＋ 3ユニット →', exact=True)).to_be_enabled()
            expect(page.get_by_role('button', name='速さ Introduction ＋ 3ユニット →', exact=True)).to_be_enabled()
            expect(page.get_by_role('button', name='データを集めて問題を解決しよう Introduction ＋ 3ユニット →', exact=True)).to_be_enabled()
            expect(page.get_by_text('番号は教科書の単元番号です。')).to_have_count(0)
            expect(page.get_by_role('heading', name='学びを広げる・ふりかえる')).to_have_count(0)
            page.reload()
            expect(page.locator('.curriculum-items button')).to_have_count(25)
            page.get_by_role('link', name='← 科目を選ぶ', exact=True).click()
            expect(page.locator('.grade-card')).to_have_count(3)
            page.go_back()
            expect(page.locator('.curriculum-items button')).to_have_count(25)
        elif subject == '理科':
            expect(page.locator('.science-topic:not(.domain-review-card)')).to_have_count(10)
            for domain in ('A 物質とエネルギー', 'B 生命', 'C 地球と宇宙'):
                expect(page.get_by_role('heading', name=domain, exact=True)).to_be_visible()
            for index in range(10):
                title = page.locator('.science-topic:not(.domain-review-card) h3').nth(index).inner_text()
                page.locator('.science-topic:not(.domain-review-card)').nth(index).click()
                expect(page.get_by_role('heading', name=title, exact=True, level=1)).to_be_visible()
                if index < 3:
                    expect(page.locator('.unit-card')).to_have_count(4)
                else:
                    expect(page.get_by_text('この単元の教材は準備中です', exact=True)).to_be_visible()
                page.reload()
                expect(page.get_by_role('heading', name=title, exact=True, level=1)).to_be_visible()
                page.go_back()
                expect(page.locator('.science-topic:not(.domain-review-card)')).to_have_count(10)
        else:
            expect(page.get_by_role('heading', name=subject, exact=True)).to_be_visible()
            expect(page.get_by_role('heading', name='ただいま準備中です')).to_be_visible()
        page.go_back()
        expect(page.locator('.grade-card')).to_have_count(3)
    page.get_by_role('link', name='小学6年生へ →').click()
    expect(page).to_have_url(BASE + '/grade6')
    for subject, fragment in [('算数の単元を選ぶ', 'math'), ('理科の単元を選ぶ', 'science'), ('問題集に挑戦する', 'workbook')]:
        page.get_by_role('button', name=subject, exact=False).click()
        expect(page).to_have_url(BASE + '/grade6#' + fragment)
        expect(page.locator('.subject-grid')).to_have_count(0)
        page.go_back()
        expect(page.locator('.subject-grid')).to_be_visible()
    page.goto(BASE + '/grade6#workbook/plant-water')
    expect(page.locator('.workbook-question').first).to_be_visible()
    field = page.locator('.workbook-question textarea').first
    field.fill('水の通り道を考える')
    page.locator('.workbook-unit-links a').first.click()
    expect(page.get_by_text('前提となる単元を復習中')).to_be_visible()
    page.get_by_role('link', name='← 問題集に戻る').click()
    expect(field).to_have_value('水の通り道を考える')
    for fragment in ('math', 'science', 'workbook', 'workbook/plant-water', 'learn/science/plants'):
        page.goto(BASE + '/#' + fragment)
        expect(page).to_have_url(BASE + '/grade6#' + fragment)
    page.get_by_role('link', name='← トップページ').click()
    expect(page).to_have_url(BASE + '/')
    Path('.local').mkdir(exist_ok=True)
    page.goto(BASE + '/grade5#science/course/unknown')
    expect(page.get_by_role('status')).to_have_text('その単元は見つかりませんでした。下の一覧から選んでください。')
    expect(page.locator('.science-topic:not(.domain-review-card)')).to_have_count(10)
    for width in (1280, 390):
        page.set_viewport_size({'width': width, 'height': 900})
        for path, name in [('/', 'home'), ('/grade5', 'grade5'), ('/grade5#math', 'grade5-math'), ('/grade5#science', 'grade5-science'), ('/grade5#science/course/running-water', 'grade5-science-detail'), ('/grade6', 'grade6')]:
            page.goto(BASE + path)
            expect(page.get_by_role('heading', level=1).first).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), path
            page.screenshot(path=f'.local/{name}-{width}.png', full_page=True)
    assert not errors, errors
    browser.close()
    print('PASS: authentication, grade navigation, placeholders, grade 6 entries, workbook state, legacy URLs, responsive layout')
