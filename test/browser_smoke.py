from pathlib import Path
from playwright.sync_api import sync_playwright


output = Path('test-results')
output.mkdir(exist_ok=True)
console_errors = []

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True,
        executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    )
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on('console', lambda message: console_errors.append(message.text) if message.type == 'error' else None)
    page.goto('http://127.0.0.1:4173')
    page.wait_for_load_state('networkidle')
    page.evaluate('localStorage.clear()')
    page.reload()
    page.wait_for_load_state('networkidle')
    assert page.locator('input[name="book"]').count() == 4
    assert page.locator('input[name="goal"], input[name="level"], input[name="quota"]').count() == 0
    assert page.get_by_text('四级', exact=True).is_visible()
    assert page.get_by_text('六级', exact=True).is_visible()
    assert page.get_by_text('雅思', exact=True).is_visible()
    assert page.get_by_text('程序员英语', exact=True).is_visible()
    assert page.locator('.choice-tile').count() == 4
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
    page.screenshot(path=output / 'desktop-onboarding.png', full_page=True)

    page.get_by_role('button', name='进入今日学习 →').click()
    page.get_by_role('button', name='开始学习').click()
    page.wait_for_selector('#word-answer')
    assert page.locator('.word-slot.pending span, .word-slot.pending small').count() == 0

    page.set_viewport_size({"width": 1180, "height": 720})
    prompt_heading = page.locator('.prompt-zone h1')
    prompt_heading.evaluate("element => { element.textContent = '每天练习会提高你的英语。' }")
    prompt_zone = page.locator('.prompt-zone')
    answer_zone = page.locator('.answer-zone')
    assert prompt_heading.evaluate('element => element.scrollWidth <= element.clientWidth')
    prompt_box = prompt_zone.bounding_box()
    answer_box = answer_zone.bounding_box()
    assert prompt_box['x'] + prompt_box['width'] <= answer_box['x']
    page.screenshot(path=output / 'desktop-overlap-regression.png', full_page=True)
    page.set_viewport_size({"width": 1440, "height": 900})

    page.locator('#word-answer').fill('I')
    page.locator('[data-action="select-word"][data-index="2"]').click()
    assert page.locator('[data-action="select-word"][data-index="0"]').inner_text().strip() == 'I'
    assert page.locator('[data-action="select-word"][data-index="0"]').get_attribute('class').find('has-draft') >= 0
    page.locator('[data-action="select-word"][data-index="0"]').click()
    assert page.locator('#word-answer').input_value() == 'I'

    page.locator('#word-answer').fill('authentication')
    page.locator('[data-action="select-word"][data-index="2"]').click()
    long_draft = page.locator('[data-action="select-word"][data-index="0"] strong')
    assert 'fit-ultra-long' in long_draft.get_attribute('class')
    assert long_draft.evaluate('element => element.scrollWidth <= element.clientWidth')
    page.locator('[data-action="select-word"][data-index="0"]').click()
    page.locator('#word-answer').fill('I')

    page.locator('[data-action="select-word"][data-index="2"]').click()
    assert page.locator('.word-slot.active label').inner_text() == '第 3 个英文单词'

    page.locator('#word-answer').fill('milk')
    page.locator('#word-answer').press('Enter')
    page.get_by_text('这个词还不正确，已错误 1 次。请继续修改。').wait_for()
    body_text = page.locator('body').inner_text()
    assert 'I drink water every morning.' not in body_text
    assert '提示' not in page.locator('.trainer-actions').inner_text()
    assert page.get_by_role('button', name='查看答案').is_visible()
    assert page.locator('.word-slot.wrong').count() == 1
    assert page.locator('.word-slot.wrong').evaluate("element => getComputedStyle(element).animationName") == 'word-error'

    page.locator('#word-answer').fill('water')
    page.locator('#word-answer').press('Enter')
    assert page.locator('.word-slot.correct').count() == 1
    assert page.locator('#word-answer').evaluate('element => element === document.activeElement')
    page.keyboard.type('every')
    assert page.locator('#word-answer').input_value() == 'every'

    page.locator('[data-action="select-word"][data-index="4"]').click()
    page.locator('#word-answer').fill('morning')
    page.locator('#word-answer').press('Enter')
    assert page.locator('.word-slot.correct').count() == 2

    page.locator('[data-action="select-word"][data-index="1"]').click()
    page.locator('#word-answer').fill('drink')
    page.locator('#word-answer').press('Enter')
    assert page.locator('.word-slot.correct').count() == 3
    page.screenshot(path=output / 'desktop-word-progress.png', full_page=True)

    page.locator('[data-action="select-word"][data-index="0"]').click()
    page.locator('#word-answer').fill('I')
    page.locator('#word-answer').press('Enter')
    page.locator('#word-answer').fill('every')
    page.locator('#word-answer').press('Enter')

    page.get_by_text('重试后写对').wait_for()
    assert page.locator('mark.target-word').first.inner_text().startswith('water')
    assert page.get_by_text('本句目标词', exact=True).is_visible()
    page.screenshot(path=output / 'desktop-learning.png', full_page=True)

    page.get_by_role('button', name='下一个句子').click()
    page.wait_for_selector('#word-answer')
    page.locator('.word-slot.active').click(position={"x": 4, "y": 58})
    assert page.locator('#word-answer').evaluate('element => element === document.activeElement')
    page.keyboard.type('We')
    assert page.locator('#word-answer').input_value() == 'We'
    page.locator('#word-answer').press('Enter')
    assert page.locator('.word-slot.correct').count() == 1
    assert page.locator('#word-answer').is_editable()
    page.once('dialog', lambda dialog: dialog.accept())
    page.get_by_role('button', name='查看答案').click()
    page.get_by_text('已加入重点复习').wait_for()
    assert page.get_by_text('本句目标词', exact=True).is_visible()
    page.get_by_role('button', name='下一个句子').click()
    page.wait_for_selector('#word-answer')
    page.wait_for_function("document.activeElement?.id === 'word-answer'")
    page.keyboard.type('My')
    assert page.locator('#word-answer').input_value() == 'My'

    continuation = browser.new_page(viewport={"width": 1280, "height": 800})
    continuation.goto('http://127.0.0.1:4173')
    continuation.wait_for_load_state('networkidle')
    continuation.evaluate("""
      const now = new Date()
      const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
      const completed = ['lesson-01', 'lesson-02', 'lesson-03', 'lesson-04', 'lesson-05']
      const reviews = Object.fromEntries(completed.map((id, index) => [id, {
        box: 1,
        due: new Date(now.getTime() + 86400000).toISOString(),
        rating: 'good',
        focus: index === 0,
        reviewedAt: new Date(now.getTime() - (completed.length - index) * 60000).toISOString(),
      }]))
      localStorage.setItem('wordtrail:v1', JSON.stringify({
        schemaVersion: 1,
        onboarded: true,
        settings: { level: 'A1', dailyQuota: 5, theme: 'light', speech: true },
        reviews,
        savedWords: [],
        articleProgress: {},
        activityDates: [key],
        dailySnapshots: { [key]: { date: key, dueIds: [], newIds: completed, completedIds: completed, readingDone: false } },
      }))
    """)
    continuation.reload()
    continuation.wait_for_load_state('networkidle')
    continuation.get_by_text('0 个到期复习 · 5 个新词', exact=True).wait_for()

    continuation.get_by_role('button', name='复习重点词', exact=True).click()
    continuation.wait_for_selector('#word-answer')
    assert continuation.get_by_text('我每天早晨喝水。', exact=True).is_visible()
    continuation.goto('http://127.0.0.1:4173/#/today')
    continuation.wait_for_load_state('networkidle')
    continuation.get_by_role('button', name='继续学习', exact=True).click()
    continuation.wait_for_selector('#word-answer')
    assert continuation.get_by_text('她睡前读一本书。', exact=True).is_visible()
    assert continuation.get_by_text('1 / 10', exact=True).is_visible()
    assert continuation.evaluate("""() => {
      const state = JSON.parse(localStorage.getItem('wordtrail:v1'))
      const snapshot = Object.values(state.dailySnapshots)[0]
      return snapshot.newIds.length === 15
        && new Set(snapshot.newIds).size === 15
        && state.settings.book === 'cet4'
        && !('goal' in state.settings)
        && !('dailyQuota' in state.settings)
    }""")
    continuation.locator('#word-answer').fill('She')
    assert continuation.locator('#word-answer').input_value() == 'She'
    continuation.close()

    dev = browser.new_page(viewport={"width": 1280, "height": 800})
    dev.goto('http://127.0.0.1:4173')
    dev.wait_for_load_state('networkidle')
    dev.evaluate("localStorage.setItem('wordtrail:v1', JSON.stringify({schemaVersion:1,onboarded:true,settings:{level:'DEV',dailyQuota:3,theme:'light',speech:true},reviews:{},savedWords:[],articleProgress:{},activityDates:[],dailySnapshots:{}}))")
    dev.reload()
    dev.wait_for_load_state('networkidle')
    assert dev.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
    dev.screenshot(path=output / 'dev-today.png', full_page=True)
    dev.get_by_text('0 个到期复习 · 6 个新词', exact=True).wait_for()
    dev.get_by_role('button', name='开始学习', exact=True).click()
    dev.wait_for_selector('#word-answer')
    assert dev.get_by_text('团队在晨会中讨论了代码。', exact=True).is_visible()
    dev.locator('#word-answer').fill('The')
    dev.locator('#word-answer').press('Enter')
    assert dev.locator('.word-slot.correct').count() == 1

    dev.goto('http://127.0.0.1:4173/#/words?q=API')
    dev.wait_for_load_state('networkidle')
    assert dev.locator('.word-row[data-id="api"]').count() == 1
    assert dev.locator('.word-row[data-id="api"] .word-name strong').inner_text() == 'API'
    dev.screenshot(path=output / 'dev-words.png', full_page=True)
    dev.locator('.word-row[data-id="api"]').click()
    assert dev.locator('.word-drawer .drawer-word h2').inner_text() == 'API'
    dev.get_by_role('button', name='关闭').click()
    dev.get_by_role('button', name='四级', exact=True).click()
    assert dev.locator('.word-row[data-id="api"]').count() == 0
    assert dev.evaluate("JSON.parse(localStorage.getItem('wordtrail:v1')).settings.book === 'cet4'")
    dev.get_by_role('button', name='程序员英语', exact=True).click()
    assert dev.locator('.word-row[data-id="api"]').count() == 1

    dev.goto('http://127.0.0.1:4173/#/phonetics')
    dev.wait_for_load_state('networkidle')
    assert dev.locator('.phoneme-card').count() == 40
    assert dev.locator('.phoneme-symbol').count() == 40
    assert dev.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
    dev.locator('.phoneme-card .phoneme-word').first.click()
    assert dev.locator('.word-drawer .drawer-word h2').is_visible()
    dev.get_by_role('button', name='关闭').click()
    dev.screenshot(path=output / 'dev-phonetics.png', full_page=True)

    dev.goto('http://127.0.0.1:4173/#/reading')
    dev.wait_for_load_state('networkidle')
    assert dev.locator('.article-row').count() == 22
    assert dev.locator('#scenario-focus').count() == 1
    dev.locator('#scenario-focus').select_option('developer-mobile')
    assert dev.locator('.article-row').count() == 1
    assert dev.get_by_text('Testing a Mobile Screen', exact=True).is_visible()
    assert dev.evaluate("JSON.parse(localStorage.getItem('wordtrail:v1')).settings.scenarioFocus.developer === 'developer-mobile'")
    dev.locator('#scenario-focus').select_option('all')
    assert dev.locator('.article-row').count() == 22
    assert dev.get_by_text('A Helpful Code Review', exact=True).is_visible()
    dev.screenshot(path=output / 'dev-reading.png', full_page=True)
    dev.locator('[data-action="open-article"][data-id="dev-remote-team"]').click()
    dev.wait_for_selector('.reader')
    assert dev.locator('.inline-word[data-id="api"]').count() == 1
    dev.locator('.inline-word[data-id="api"]').click()
    assert dev.locator('.word-drawer .drawer-word h2').inner_text() == 'API'
    dev.get_by_role('button', name='关闭').click()
    for question_index in range(3):
        dev.locator(f'input[name="q{question_index}"][value="0"]').check()
    dev.get_by_role('button', name='提交答案').click()
    dev.get_by_text('3 / 3', exact=True).wait_for()
    dev.goto('http://127.0.0.1:4173/#/settings')
    dev.wait_for_load_state('networkidle')
    assert dev.locator('input[name="book"][value="developer"]').is_checked()
    assert dev.locator('input[name="goal"], input[name="level"], input[name="quota"]').count() == 0
    dev.locator('input[name="book"][value="cet6"]').check()
    dev.get_by_role('button', name='保存设置').click()
    assert dev.locator('input[name="book"][value="cet6"]').is_checked()
    dev.goto('http://127.0.0.1:4173/#/today')
    dev.wait_for_load_state('networkidle')
    dev.get_by_text('0 个到期复习 · 8 个新词', exact=True).wait_for()
    dev.close()

    onboarding = browser.new_page(viewport={"width": 390, "height": 844})
    onboarding.goto('http://127.0.0.1:4173')
    onboarding.wait_for_load_state('networkidle')
    onboarding.evaluate('localStorage.clear()')
    onboarding.reload()
    onboarding.wait_for_load_state('networkidle')
    assert onboarding.get_by_text('程序员英语', exact=True).is_visible()
    assert onboarding.locator('input[name="book"]').count() == 4
    assert onboarding.locator('input[name="goal"], input[name="level"], input[name="quota"]').count() == 0
    assert onboarding.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
    onboarding_action = onboarding.get_by_role('button', name='进入今日学习 →')
    assert onboarding_action.is_visible()
    assert onboarding_action.bounding_box()['y'] + onboarding_action.bounding_box()['height'] <= 844
    onboarding.screenshot(path=output / 'mobile-onboarding-dev.png', full_page=True)
    onboarding.close()

    mobile = browser.new_page(viewport={"width": 390, "height": 844})
    mobile.goto('http://127.0.0.1:4173')
    mobile.wait_for_load_state('networkidle')
    mobile.evaluate("localStorage.setItem('wordtrail:v1', JSON.stringify({schemaVersion:1,onboarded:true,settings:{level:'A1',dailyQuota:5,theme:'dark',speech:true},reviews:{},savedWords:[],articleProgress:{},activityDates:[],dailySnapshots:{}}))")
    mobile.reload()
    mobile.wait_for_load_state('networkidle')
    assert mobile.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
    mobile.screenshot(path=output / 'mobile-dark-today.png', full_page=True)
    mobile.goto('http://127.0.0.1:4173/#/settings')
    mobile.wait_for_load_state('networkidle')
    assert mobile.locator('input[name="book"]').count() == 4
    assert mobile.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
    mobile.screenshot(path=output / 'mobile-dark-settings.png', full_page=True)
    mobile.goto('http://127.0.0.1:4173/#/words')
    mobile.wait_for_load_state('networkidle')
    assert mobile.locator('.word-row').count() == 60
    mobile.locator('#scenario-focus').select_option('daily-digital-life')
    assert mobile.locator('.word-row').count() == 10
    assert mobile.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
    mobile.screenshot(path=output / 'mobile-dark-scenario-words.png', full_page=True)
    mobile.goto('http://127.0.0.1:4173/#/reading')
    mobile.wait_for_load_state('networkidle')
    assert mobile.locator('#scenario-focus').input_value() == 'daily-digital-life'
    assert mobile.locator('.article-row').count() == 1
    assert mobile.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
    mobile.goto('http://127.0.0.1:4173/#/today')
    mobile.wait_for_load_state('networkidle')
    mobile.get_by_role('button', name='开始学习').click()
    mobile.wait_for_selector('#word-answer')
    assert mobile.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')
    mobile.screenshot(path=output / 'mobile-dark-learning.png', full_page=True)

    browser.close()

assert not console_errors, f'Browser console errors: {console_errors}'
print('Browser smoke test passed; desktop and mobile screenshots written to test-results/.')
