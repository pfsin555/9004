from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True)
 page=b.new_page(viewport={'width':1024,'height':576})
 errors=[]
 page.on('pageerror',lambda e: (print(e),errors.append(e)))
 page.set_default_timeout(3000)
 html=Path('9004.html').read_text(encoding='utf8').replace('  // Main 60fps loop','''  window.testGame = {
    kill(){for(const e of rooms[roomIndex].enemies)if(e.kind!=='dummy')hitEnemy(e,5000,0,0)},
    walk(){player.x=drops[0].x;player.y=drops[0].y},
    exit(){player.x=1542;player.y=420},
    get room(){return roomIndex},
    get gear(){return gear},
    get stats(){return [bonus(0),bonus(1),bonus(2)]},
    get loot(){return drops.length}
  };
  // Main 60fps loop''')
 page.route('https://game.test/',lambda route:route.fulfill(content_type='text/html; charset=utf-8',body=html))
 page.goto('https://game.test/')
 page.keyboard.press('Enter')
 page.wait_for_timeout(1700)
 page.evaluate('testGame.kill()')
 page.wait_for_timeout(400)
 page.evaluate('testGame.walk()')
 page.wait_for_timeout(220)
 page.keyboard.press('i')
 page.locator('#items button').filter(has_text='武器').first.click()
 assert page.evaluate('testGame.stats[0]')>0
 page.locator('#worn button').first.click()
 assert page.evaluate('testGame.stats[0]')==0
 page.locator('#items button').filter(has_text='武器').first.click()
 page.keyboard.press('Escape')
 for i in range(1,4):
  page.evaluate('testGame.exit()')
  page.wait_for_function(f'testGame.room=={i}')
  page.wait_for_timeout(2700)
  page.screenshot(path=f'previews/room{i}.png')
  page.evaluate('testGame.kill()')
  assert page.evaluate('testGame.loot')>0
 page.wait_for_selector('#clear-modal.open')
 page.click('#clear-bag')
 page.screenshot(path='previews/inventory.png')
 gear=page.evaluate('testGame.gear')
 assert any(it['id']>=9 for it in gear['items'])
 page.keyboard.press('Escape')
 page.click('#btn-replay')
 assert page.evaluate('testGame.room')==0
 page.reload()
 assert page.evaluate('testGame.gear')==gear
 print(gear)
 assert not errors
 b.close()


