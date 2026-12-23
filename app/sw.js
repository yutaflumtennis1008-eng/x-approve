// 運営ノートのアイコンの赤丸の数字を、アプリを閉じているあいだに変える係。iPhone の決まりで、短い知らせも必ず出す。
// 知らせの文は、この端末だけが開ける形で届く。
'use strict';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function badge(keys) {
  if (!Array.isArray(keys) || !self.navigator.setAppBadge) return;
  let seen = [];
  try { const r = await (await caches.open('unei')).match('./seen'); if (r) seen = await r.json(); } catch (e) { /* 見た控えがなければ全部を数える */ }
  await self.navigator.setAppBadge(keys.filter(k => !seen.includes(k)).length);
}
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (err) { /* 読めないときも、知らせだけは出す */ }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || '運営ノート', { body: d.body || '新しく取り組むことがあります', icon: 'icon-b-180.png', silent: true }),
    badge(d.keys).catch(() => {})]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(all => {
    const open = all.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
