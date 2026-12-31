from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True)
 page=b.new_page(viewport={'width':1024,'height':576})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)) if len(errors)<5 else None)
 page.set_default_timeout(3500)
 page.goto(Path('9004.html').resolve().as_uri())
 page.screenshot(path='previews/title.png')
 page.click('#codex-btn')
 page.wait_for_timeout(180)
 page.screenshot(path='previews/codex.png')
 for g,total in enumerate([3,7,6]):
  page.locator('#tabs button').nth(g).click()
  assert page.locator('#entries button').count()==total
  for j in range(total):
   button=page.locator('#entries button').nth(j)
   button.click()
   assert page.inner_text('#page-info h2')==button.inner_text()
   if g==1 and j==0:page.screenshot(path='previews/fifteen.png')
 page.click('#back-title')
 page.evaluate("""localStorage.setItem('9004.equipment.v1',JSON.stringify({items:Array.from({length:12},(_,id)=>({id,lv:0})),worn:[null,null,null]}))""")
 page.reload()
 page.click('#btn-start')
 page.wait_for_timeout(1800)
 page.screenshot(path='previews/battle.png')
 page.keyboard.press('i')
 count=page.evaluate("""()=>{
 const looks=new Set(),click=b=>b.click();
 for(const w of ['斥候短刀','霜鋼長劍','魔晶大劍','獄炎長槍']){
  if(w)click([...document.querySelectorAll('#items button')].find(b=>b.textContent.includes(w)));
  for(const a of ['','斥候','霜鋼','魔晶','獄炎']){
   if(a)click([...document.querySelectorAll('#items button')].find(b=>b.textContent.includes(a+'鎧甲')));
   looks.add(document.querySelector('#fitting').toDataURL());
   if(a)click(document.querySelectorAll('#worn button')[1]);
  }
  if(w)click(document.querySelector('#worn button'));
 }
 return looks.size
 }""")
 print('unique',count,errors)
 assert count==4
 for label in ['霜鋼鎧甲','獄炎長槍']:
  page.locator('#items button').filter(has_text=label).click()
 page.mouse.move(5,5)
 page.screenshot(path='previews/fitting.png')
 page.keyboard.press('Escape')
 page.wait_for_timeout(300)
 page.screenshot(path='previews/equipped.png')
 page.keyboard.press('q')
 page.wait_for_timeout(360)
 page.screenshot(path='previews/awake.png')
 assert not errors,errors
 b.close()
