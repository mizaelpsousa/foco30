import {test,expect} from '@playwright/test';
test('agenda persists after reload',async({page})=>{
 await page.goto('http://127.0.0.1:8080/aurora/');
 await page.locator('nav [data-tab="Agenda"]').click();
 await page.locator('#add [name=time]').fill('09:00');
 await page.locator('#add [name=title]').fill('Teste de homologação');
 await page.locator('#add button').click();
 await expect(page.getByText('Teste de homologação',{exact:true})).toBeVisible();
 await page.reload();
 await page.locator('nav [data-tab="Agenda"]').click();
 await expect(page.getByText('Teste de homologação',{exact:true})).toBeVisible();
});
test('all navigation tabs render without runtime errors',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8080/aurora/');
 await expect(page.locator('#app h1')).toBeVisible();
 for(const button of await page.locator('nav [data-tab]').all()){
  await button.click();
  await expect(page.locator('#app h1')).toBeVisible();
 }
 expect(errors).toEqual([]);
});
