// 오프라인 캐시. 저장해 둔 파일로 바로 열고, 새 버전은 모든 파일을 받은 다음 한꺼번에 바꾼다.
// 앱 파일을 추가·삭제하면 아래 목록을 고친다. 앱 파일의 내용을 바꾸면 CACHE 숫자와 index.html의 ?v= 숫자를 꼭 함께 올린다.
// 숫자를 올리지 않으면 이미 앱을 쓰던 사람에게는 바뀐 내용이 가지 않는다 (GitHub의 자동 검사가 확인한다).
const CACHE = "mathtime-v36";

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
  "js/lessons/plus.js",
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
  "js/acad/g2.js",
  "js/acad/g3.js",
  "js/acad/g4.js",
  "js/acad/g5.js",
  "js/acad/g6.js",
  "js/acad/x2.js",
  "js/acad/x3.js",
  "js/acad/x4.js",
  "js/acad/x5.js",
  "js/acad/x6.js",
  "js/more.js",
  "js/more2.js",
  "js/top/pics.js",
  "js/acad/pics.js",
  "js/mid/kit.js",
  "js/mid/m1a.js",
  "js/mid/m1b.js",
  "js/mid/m2a.js",
  "js/mid/m2b.js",
  "js/mid/m3a.js",
  "js/mid/m3b.js",
  "js/petart.js",
  "js/extras.js",
  "js/contest.js",
  "js/contest2.js",
  "js/room.js",
  "js/events.js",
  "js/keep.js",
  "js/why.js",
  "js/prep.js",
  "js/strategy.js",
  "js/write.js",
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

  // 저장해 둔 파일은 여기서 바꾸지 않는다. 하나씩 새로 받아 바꾸면 새 파일과 예전 파일이 섞일 수 있다.
  // 새 버전은 위의 install에서 모든 파일을 새 저장소에 받은 다음 한꺼번에 바꾼다.
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      try {
        return await fetch(request);
      } catch {
        // 오프라인에서 처음 보는 주소로 들어오면 앱 첫 화면을 보여 준다.
        const home = request.mode === "navigate" && (await cache.match("index.html"));
        return home || Response.error();
      }
    })
  );
});
