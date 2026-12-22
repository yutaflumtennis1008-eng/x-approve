// 運営ノートの通知を受け取る係。通知の文は、この端末だけが開ける形で届く。画面の控えは持たない。
'use strict';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (err) { /* 読めないときも、知らせだけは出す */ }
  const jobs = [self.registration.showNotification(d.title || '運営ノート', { body: d.body || '新しく取り組むことがあります', icon: 'icon-180.png' })];
  if (self.navigator.setAppBadge && Number.isInteger(d.badge)) jobs.push(self.navigator.setAppBadge(d.badge).catch(() => {}));
  e.waitUntil(Promise.all(jobs));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(all => {
    const open = all.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
