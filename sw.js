// 개미 모험 오프라인 지원: 한 번 열면 인터넷 없이도 실행돼요. (멀티플레이는 인터넷이 필요해요)
// 게임을 고친 뒤 올릴 때는 아래 버전 숫자를 하나 올려 주세요. (예: ant-v3)
const V = 'ant-v23';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
// 한 번 받으면 바뀌지 않는 파일들(3D 프로그램, 글꼴, 멀티플레이 프로그램)만 저장해서 써요.
const STATIC_HOSTS = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // 내 저장소의 파일(게임, 설정): 인터넷이 되면 새 것, 안 되면 저장된 것
  if (u.origin === location.origin) {
    // 오래된 파일을 쓰지 않도록 항상 서버에 새 것이 있는지 확인해요.
    e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r.mode === 'navigate' ? './index.html' : r, cp)); }
      return res;
    }).catch(() => caches.match(r.mode === 'navigate' ? './index.html' : r)));
    return;
  }
  // 3D 프로그램·글꼴: 저장된 것을 먼저 쓰고, 없으면 받아서 저장
  if (STATIC_HOSTS.includes(u.hostname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    })));
  }
  // 그 밖의 것(멀티플레이 서버 등)은 건드리지 않아요.
});
