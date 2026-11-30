// 오프라인 캐시. 캐시에 있으면 바로 보여 주고, 뒤에서 새 버전을 받아 다음 실행 때 반영한다.
// 앱 파일을 추가·삭제하면 아래 목록을 고치고, 내용을 바꾸면 CACHE 숫자와 index.html의 ?v= 숫자를 함께 올린다.
const CACHE = "mathtime-v25";

const APP_FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/style.css",
  "css/features.css",
  "css/more.css",
  "css/ux.css",
  "js/core.js",
  "js/draw.js",
  "js/draw2.js",
  "js/curriculum.js",
  "js/units/g2.js",
  "js/units/g3.js",
  "js/units/g4.js",
  "js/units/g5.js",
  "js/units/g6.js",
  "js/units/g2b.js",
  "js/units/g3b.js",
  "js/units/g4b.js",
  "js/units/g5b.js",
  "js/units/g6b.js",
  "js/lessons/g2.js",
  "js/lessons/g3.js",
  "js/lessons/g4.js",
  "js/lessons/g5.js",
  "js/lessons/g6.js",
  "js/store.js",
  "js/fx.js",
  "js/badges.js",
  "js/challenge.js",
  "js/drill.js",
  "js/widgets.js",
  "js/additions.js",
  "js/hard/g2.js",
  "js/hard/g3.js",
  "js/hard/g4.js",
  "js/hard/g5.js",
  "js/hard/g6.js",
  "js/top/g2.js",
  "js/top/g3.js",
  "js/top/g4.js",
  "js/top/g5.js",
  "js/top/g6.js",
  "js/top/x2.js",
  "js/top/x3.js",
  "js/top/x4.js",
  "js/top/x5.js",
  "js/top/x6.js",
  "js/top/pics.js",
  "js/petart.js",
  "js/extras.js",
  "js/contest.js",
  "js/room.js",
  "js/events.js",
  "js/keep.js",
  "js/app.js",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
];

self.addEventListener("install", (event) => {
  // 브라우저의 HTTP 캐시에 남은 예전 파일을 받지 않도록 항상 서버에서 새로 받는다.
  const fresh = APP_FILES.map((url) => new Request(url, { cache: "reload" }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(fresh)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: true });
      const network = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      const response = await network;
      if (response) return response;
      // 오프라인에서 처음 보는 주소로 들어오면 앱 첫 화면을 보여 준다.
      return request.mode === "navigate" ? cache.match("index.html") : Response.error();
    })
  );
});
