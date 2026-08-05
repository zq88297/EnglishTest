import sys
from pathlib import Path
from playwright.sync_api import sync_playwright


output = Path(sys.argv[1] if len(sys.argv) > 1 else 'test-results/design-after')
output.mkdir(parents=True, exist_ok=True)
base_url = 'http://127.0.0.1:4173'

state = """{
  schemaVersion: 1,
  onboarded: true,
  settings: { level: 'A1', dailyQuota: 5, theme: 'light', speech: true },
  reviews: {}, savedWords: [], articleProgress: {}, activityDates: [], dailySnapshots: {}
}"""

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True,
        executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    )
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(base_url)
    page.wait_for_load_state('networkidle')
    page.evaluate(f"localStorage.setItem('wordtrail:v1', JSON.stringify({state}))")
    page.reload()
    page.wait_for_load_state('networkidle')

    for route in ['today', 'words', 'phonetics', 'reading', 'progress', 'settings']:
        page.goto(f'{base_url}/#/{route}')
        page.wait_for_load_state('networkidle')
        page.screenshot(path=output / f'desktop-{route}.png', full_page=True)

    mobile = browser.new_page(viewport={"width": 390, "height": 844})
    mobile.goto(f'{base_url}/#/today')
    mobile.wait_for_load_state('networkidle')
    mobile.evaluate(f"localStorage.setItem('wordtrail:v1', JSON.stringify({state}))")
    mobile.reload()
    mobile.wait_for_load_state('networkidle')
    mobile.screenshot(path=output / 'mobile-today.png', full_page=True)
    mobile.get_by_role('button', name='开始学习').click()
    mobile.wait_for_selector('#word-answer')
    mobile.screenshot(path=output / 'mobile-learning.png', full_page=True)
    browser.close()

print(f'Design audit screenshots written to {output}.')
