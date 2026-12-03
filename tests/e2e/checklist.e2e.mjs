// Ticking a checklist item (8.106.0):
// - the row stays put while the tick shows, then glides to the bottom once,
//   whenever the write's snapshot arrives (it used to go down, up, and down
//   again);
// - an item for several people is ticked by each of them for their own
//   part: half a ring and a check on whoever did theirs, done once all did.
//   In one person's list (the filter), a tap ticks their part.
//   bash scripts/run-e2e.sh tests/e2e/checklist.e2e.mjs
// Screenshots: .e2e/checklist/
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const out = `${process.argv[2] || '.e2e'}/checklist`;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.setDefaultTimeout(15000);
const errors = [];
page.on('pageerror', e => errors.push(e.message));
let failed = 0;
async function step(name, fn) {
  try { await fn(); console.log(`  ok    ${name}`); }
  catch (e) { failed++; console.log(`  FAIL  ${name}: ${e.message.split('\n')[0]}`); await page.screenshot({ path: `${out}/fail-${name.replace(/\W+/g, '_')}.png` }).catch(() => {}); }
}
const shot = async (name) => { await page.waitForTimeout(400); await page.screenshot({ path: `${out}/${name}.png` }); };

const DB = 'http://127.0.0.1:8080/v1/projects/demo-flights/databases/(default)/documents';
const admin = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
const value = (v) => v === null ? { nullValue: null }
  : typeof v === 'boolean' ? { booleanValue: v }
  : typeof v === 'string' ? { stringValue: v }
  : typeof v === 'number' ? { integerValue: String(v) }
  : Array.isArray(v) ? { arrayValue: { values: v.map(value) } }
  : { mapValue: { fields: fields(v) } };
const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, value(v)]));
const put = (path, data) => fetch(`${DB}/${path}`, { method: 'PATCH', headers: admin, body: JSON.stringify({ fields: fields(data) }) })
  .then(r => { if (!r.ok) throw new Error(`${path}: ${r.status}`); });
const read = (path) => fetch(`${DB}/${path}`, { headers: admin }).then(r => r.json());
const tickOf = async (id) => {
  const f = (await read(`trips/cl/checklist/${id}`)).fields || {};
  return { completed: !!f.completed?.booleanValue, by: (f.completedBy?.arrayValue?.values || []).map(v => v.stringValue) };
};
async function until(fn, what) {
  for (let i = 0; i < 40; i++) { const v = await fn(); if (v) return v; await page.waitForTimeout(250); }
  throw new Error(`never: ${what}`);
}

await page.goto('http://localhost:5173/');
await page.getByText('התחבר עם Google').waitFor();
const signIn = (email) => page.evaluate((e) => window.__e2eSignIn(e).then(c => c.user.uid), email);
const partner = await signIn('cl-partner@example.com');
await page.getByText('צור טיול ראשון').waitFor();
await page.waitForTimeout(1500);
const me = await signIn('cl-owner@example.com');
await page.getByText('צור טיול ראשון').waitFor();
await page.waitForTimeout(1500);
await put(`users/${partner}`, { displayName: 'דנה', email: 'cl-partner@example.com' });
await put('trips/cl', {
  name: 'ליסבון', destination: 'ליסבון, פורטוגל', dates: '12.11.2026 - 18.11.2026',
  members: { [me]: 'owner', [partner]: 'editor' }, memberIds: [me, partner],
});
const cat = 'בגדים';
await put('trips/cl/checklist/a', { text: 'מטען', category: cat, completed: false, createdBy: me, createdAt: 1 });
await put('trips/cl/checklist/b', { text: 'אוהל', category: cat, completed: false, createdBy: me, createdAt: 2, assignedTo: [me, partner] });
await put('trips/cl/checklist/c', { text: 'כובע', category: cat, completed: false, createdBy: me, createdAt: 3 });
await put('trips/cl/checklist/d', { text: 'משקפיים', category: cat, completed: false, createdBy: me, createdAt: 4 });

await page.locator('.trip-card', { hasText: 'ליסבון' }).getByText('פתח טיול').click();
await page.locator('nav button.nav-item[aria-label="צ\'קליסט"]').click();
const header = page.locator('.app-content .section-header', { hasText: cat });
await header.locator('.section-header-toggle').click();
const row = (t) => page.locator('.app-content [data-flip]', { hasText: t }).first();
const circle = (t) => row(t).locator('button.check-circle');
const names = () => page.locator('.app-content [data-flip]').evaluateAll(els => els.map(e => e.querySelector('.list-card-title')?.textContent.trim()));
await row('משקפיים').waitFor();

await step('a ticked item stays, then goes down once: never down, up and down again', async () => {
  await page.waitForTimeout(500);
  const order = await names();
  const t = order[0];
  // Where the row is seen, every frame, from the tap until it settles.
  const track = page.evaluate((text) => new Promise(resolve => {
    const el = [...document.querySelectorAll('.app-content [data-flip]')].find(e => e.textContent.includes(text));
    const ys = []; const t0 = performance.now();
    const tick = () => {
      ys.push(Math.round(el.getBoundingClientRect().top));
      if (performance.now() - t0 < 1800) requestAnimationFrame(tick); else resolve(ys);
    };
    requestAnimationFrame(tick);
  }), t);
  await circle(t).tap();
  const ys = await track;
  const back = ys.findIndex((y, i) => i > 0 && y < Math.max(...ys.slice(0, i)) - 30);
  if (back !== -1) throw new Error(`the row went back up at frame ${back}: ${ys.join(',')}`);
  if (ys[ys.length - 1] <= ys[0]) throw new Error(`it did not go down: ${ys.join(',')}`);
  const after = await names();
  if (after[after.length - 1] !== t) throw new Error(`not last: ${after.join(', ')}`);
});

await step('an item for two: my tap ticks my part, half a ring and a check on my avatar', async () => {
  await circle('אוהל').tap();
  await until(async () => (await circle('אוהל').getAttribute('aria-pressed')) === 'mixed', 'mixed');
  const t = await until(async () => { const v = await tickOf('b'); return v.by.length ? v : null; }, 'written');
  if (t.completed || t.by.join() !== me) throw new Error(`wrote ${JSON.stringify(t)}`);
  if (!(await circle('אוהל').evaluate(el => el.classList.contains('mine')))) throw new Error('no check for my part');
  if (await row('אוהל').locator('.list-card.muted').count()) throw new Error('half done looks done');
  if ((await row('אוהל').locator('.done-badge').count()) !== 1) throw new Error('not one avatar marked');
  await page.waitForTimeout(900);
  const order = await names();
  if (order.indexOf('אוהל') > order.indexOf('משקפיים')) throw new Error(`a half went down: ${order.join(', ')}`);
  await shot('half');
});

await step('in Dana\'s list her part is open, and a tap there ticks hers: done for both', async () => {
  await page.locator('.app-content .plan-filter-pill').click();
  await page.locator('.filter-menu [role="radiogroup"][aria-label="שייך ל"] [role="radio"]', { hasText: 'דנה' }).click();
  await page.locator('.filter-menu-footer .btn-primary').click();
  if ((await circle('אוהל').getAttribute('aria-pressed')) !== 'mixed') throw new Error('Dana\'s part shows done');
  await shot('dana');
  await circle('אוהל').tap();
  await until(async () => (await tickOf('b')).completed, 'completed');
  await until(async () => (await circle('אוהל').getAttribute('aria-pressed')) === 'true', 'ticked');
  await page.locator('.app-content .plan-filter-pill').click();
  await page.locator('.filter-menu-footer .btn-secondary').click();
  await page.locator('.filter-menu-footer .btn-primary').click();
  await until(async () => await row('אוהל').locator('.list-card.muted').count(), 'muted for all');
});

await step('taking my part back reopens it; Dana\'s stays', async () => {
  await circle('אוהל').tap();
  await until(async () => { const v = await tickOf('b'); return !v.completed && v.by.join() === partner; }, 'only Dana');
  await until(async () => (await circle('אוהל').getAttribute('aria-pressed')) === 'mixed', 'mixed again');
  if (await circle('אוהל').evaluate(el => el.classList.contains('mine'))) throw new Error('still my check');
  await shot('dana-only');
});

if (errors.length) { failed++; console.log(`  FAIL  page errors: ${errors.join(' | ')}`); }
await browser.close();
process.exit(failed ? 1 : 0);
