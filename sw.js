// 개미 모험 오프라인 지원: 한 번 열면 인터넷 없이도 실행돼요.
// 게임을 고친 뒤 올릴 때는 아래 버전 숫자를 하나 올려 주세요. (예: ant-v2)
const V = 'ant-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const same = new URL(r.url).origin === location.origin;
  // 게임 화면: 인터넷이 되면 새 버전, 안 되면 저장된 버전
  if (same && r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put('./index.html', cp)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // 그 밖의 파일(아이콘, three.js, 글꼴): 저장된 것을 먼저 쓰고, 없으면 받아서 저장
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
    if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  })));
});
