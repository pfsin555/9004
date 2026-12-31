from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True)
 page=b.new_page(viewport={'width':1024,'height':576})
 errors=[]
 page.on('pageerror',lambda e: (print(e),errors.append(e)))
 page.goto(Path('9004.html').resolve().as_uri())
 page.wait_for_timeout(450)
 page.screenshot(path='previews/title.png')
 page.click('#btn-start',timeout=2500)
 page.wait_for_timeout(1900)
 page.screenshot(path='previews/battle.png')
 page.keyboard.press('q')
 page.wait_for_timeout(350)
 page.screenshot(path='previews/awake.png')
 page.wait_for_timeout(4300)
 page.keyboard.down('ArrowRight')
 page.wait_for_timeout(1800)
 page.keyboard.up('ArrowRight')
 page.keyboard.press('i')
 page.screenshot(path='previews/gear.png')
 print(page.locator('#items').inner_text())
 assert not errors
 b.close()


