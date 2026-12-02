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

test('guest and two authenticated workspaces remain isolated',async({page})=>{
 await page.route('**/auth/v1/token?grant_type=password',async route=>{
  const {email}=route.request().postDataJSON();
  const id=email.startsWith('a@')?'11111111-1111-4111-8111-111111111111':'22222222-2222-4222-8222-222222222222';
  await route.fulfill({json:{access_token:'test-token',refresh_token:'test-refresh',expires_at:Math.floor(Date.now()/1000)+3600,user:{id,email}}});
 });
 await page.route('**/auth/v1/logout',route=>route.fulfill({status:200,json:{}}));
 await page.goto('http://127.0.0.1:8080/aurora/');
 async function agenda(){await page.locator('nav [data-tab="Agenda"]').click()}
 async function add(title){await agenda();await page.locator('#add [name=time]').fill('09:00');await page.locator('#add [name=title]').fill(title);await page.locator('#add button').click();await expect(page.getByText(title,{exact:true})).toBeVisible()}
 async function login(email){await page.locator('#account').click();await page.locator('#loginForm [name=email]').fill(email);await page.locator('#loginForm [name=password]').fill('test-password');await page.locator('#loginForm button.primary').click();await expect(page.locator('#account')).toHaveText('Sair da conta')}
 async function logout(){page.once('dialog',d=>d.accept());await page.locator('#account').click();await expect(page.locator('#account')).toHaveText('Entrar')}
 await add('Guest only');
 await login('a@example.test');await agenda();await expect(page.getByText('Guest only',{exact:true})).toHaveCount(0);await add('Account A only');
 await logout();await agenda();await expect(page.getByText('Guest only',{exact:true})).toBeVisible();await expect(page.getByText('Account A only',{exact:true})).toHaveCount(0);
 await login('b@example.test');await agenda();await expect(page.getByText('Account A only',{exact:true})).toHaveCount(0);await expect(page.getByText('Guest only',{exact:true})).toHaveCount(0);await add('Account B only');
 await logout();await login('a@example.test');await agenda();await expect(page.getByText('Account A only',{exact:true})).toBeVisible();await expect(page.getByText('Account B only',{exact:true})).toHaveCount(0);
});
