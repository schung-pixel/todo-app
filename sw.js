// 할 일 PWA 서비스 워커: 설치 가능 조건 충족 + 오프라인용 캐시(항상 네트워크 우선)
// GitHub API(api.github.com) 요청은 캐시하지 않고 그대로 통과시킨다.
var CACHE = "todo-app-v7";
var SHELL = ["./", "index.html", "manifest.json?v=3", "icon.svg",
  "icon-192.png", "icon-512.png", "icon-maskable-512.png",
  "icon.svg?v=3", "icon-192.png?v=3", "icon-512.png?v=3", "icon-maskable-512.png?v=3"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (e.request.mode === "navigate") {
    // 페이지는 네트워크 우선, 오프라인이면 캐시된 셸
    e.respondWith(
      fetch(e.request, { cache: "no-cache" }).catch(function () { return caches.match("index.html"); })
    );
    return;
  }
  // 매니페스트, 아이콘 등도 네트워크 우선. no-cache 로 GitHub Pages 의 10분 브라우저 캐시를 건너뛰고 서버에 재확인(바뀌지 않았으면 304)
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () { return caches.match(e.request); })
  );
});
