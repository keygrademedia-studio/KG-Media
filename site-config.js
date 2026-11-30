/*
  KEYGRADE MEDIA · USTAWIENIA STRONY
  Ten plik edytujesz, żeby podmienić filmy, kadry przed/po, opinie, liczby i sekcję „o mnie”.
  Teksty sekcji, cennik i FAQ są w index.html. Pełna instrukcja: README.md.

  Źródła wideo (source):
    { type: "hls",     url: "https://vz-xxxx.b-cdn.net/ID/playlist.m3u8" }   ← ZALECANE (Bunny Stream, do 4K)
    { type: "vimeo",   id: "912345678" }
    { type: "youtube", id: "abcDEF123" }
    { type: "mp4",     url: "https://.../plik.mp4" }                          ← tylko małe pliki

  ZASADA: pokazuj tylko prawdziwe rzeczy. Puste listy (stats, testimonials) = sekcja jest ukryta.
*/
window.KEYGRADE = {

  // Formularz: zostaw "/api/lead" (wysyłka przez Resend, patrz README).
  formEndpoint: "/api/lead",

  // Showreel w tle hero. "preview" = krótka pętla bez dźwięku (leży w media/, ok. 2,7 MB).
  // "full" = pełny showreel w okienku (Bunny Stream). Dopóki "full" jest pusty, przycisk „Watch” jest ukryty.
  showreel: {
    preview: { type: "mp4", url: "media/hero-loop.mp4" },
    poster: "media/hero-loop.jpg",
    full: { type: "hls", url: "" },
    label: "Watch the showreel"
  },

  // Porównanie przed/po: kadry z tego samego ujęcia (Bandon, Oregon: wersja bez gradingu i po gradingu).
  compare: [
    { label: "Interior", before: "media/cmp-interior-before.jpg", after: "media/cmp-interior-after.jpg" },
    { label: "Fire pit", before: "media/cmp-firepit-before.jpg",  after: "media/cmp-firepit-after.jpg" },
    { label: "Aerial",   before: "media/cmp-aerial-before.jpg",   after: "media/cmp-aerial-after.jpg" }
  ],

  // Portfolio. format: "h" (16:9) | "v" (pion) | "wide" (pełna szerokość). category: "tour" | "reel" | "event".
  // loop   = krótki podgląd bez dźwięku z folderu media/ (gra w kafelku).
  // source = PEŁNY film w 4K z Bunny Stream. Gdy wkleisz link, kafelek staje się klikalny i otwiera odtwarzacz.
  // { private: true } = kafelek „prywatne próbki na maila”.
  work: [
    { title: "Bandon, Oregon", meta: "Listing tour · 3:18 · coastline drone, putting green, twilight", category: "tour", format: "wide",
      poster: "media/bandon-tour.jpg", loop: "media/bandon-tour.mp4", source: { type: "hls", url: "https://vz-d3019eb6-513.b-cdn.net/3fd569b3-8f05-48e7-92a8-633cf039f31e/playlist.m3u8" } },
    { title: "Twilight estate", meta: "Listing tour · 3:37 · dusk exterior, interiors, garage", category: "tour", format: "h",
      poster: "media/estate-tour.jpg", loop: "media/estate-tour.mp4", source: { type: "hls", url: "https://vz-d3019eb6-513.b-cdn.net/a674e133-21d4-479f-9ffe-0f7ff7f0a9d4/playlist.m3u8" } },
    { title: "Bandon, after dark", meta: "Reel · 1:55 · night exterior, interiors", category: "reel", format: "v",
      poster: "media/bandon-reel.jpg", loop: "media/bandon-reel.mp4", source: { type: "hls", url: "https://vz-d3019eb6-513.b-cdn.net/1bcae689-293a-4257-bd15-c5ed69435e60/playlist.m3u8" } },
    { title: "Modern farmhouse", meta: "Reel · 0:40 · drone, motion transitions", category: "reel", format: "v",
      poster: "media/farmhouse-reel.jpg", loop: "media/farmhouse-reel.mp4", source: { type: "hls", url: "https://vz-d3019eb6-513.b-cdn.net/ce8d5c6b-343d-4155-be83-33cdff62d0da/playlist.m3u8" } },
    { title: "Modern craftsman", meta: "Listing tour · 2:05 · drone, summer light", category: "tour", format: "h",
      poster: "media/craftsman-tour.jpg", loop: "media/craftsman-tour.mp4", source: { type: "hls", url: "https://vz-d3019eb6-513.b-cdn.net/712831b0-77b8-4dbf-a74c-007596644ace/playlist.m3u8" } },
    { title: "Fairmount Pines, Poconos", meta: "Reel · 0:59 · short-term rental", category: "reel", format: "v",
      poster: "media/fairmount-reel.jpg", loop: "media/fairmount-reel.mp4", source: { type: "hls", url: "https://vz-d3019eb6-513.b-cdn.net/228048f7-6dc5-4be3-8cf6-d7b34181e2a6/playlist.m3u8" } },
    { private: true, format: "h", label: "Private reel",
      title: "More work under NDA.",
      text: "Most of what we edit ships under our clients' own brands, so we share it privately. Tell us what you shoot and we'll email a reel that matches.",
      cta: "Email me the private reel" }
  ],

  // Prawdziwe liczby. Przykład: { value: "140+", label: "listings edited in 2026" }
  stats: [],

  // Prawdziwe opinie, za zgodą klienta. Przykład:
  // { quote: "I got my evenings back.", name: "Jake Miller", role: "Miller Media · Austin, TX", photo: "media/jake.jpg" }
  testimonials: [],

  // Sekcja „Your editor”. Pojawi się, gdy wpiszesz imię.
  editor: {
    name: "",
    role: "Founder & lead editor",
    photo: "",          // np. "media/editor.jpg", pionowe 4:5
    bio: ""             // 2–3 zdania po angielsku
  },

  // Godziny pracy studia (do osi czasu w sekcji Overnight)
  studio: { timezone: "Europe/Warsaw", label: "Keygrade studio", startHour: 8, endHour: 22 },

  // Miasta: upload = do której klient wrzuca materiał, deliver = o której dostaje film (czas lokalny, następny dzień)
  cities: [
    { name: "Los Angeles", short: "LA",       tz: "America/Los_Angeles", upload: 18, deliver: 7 },
    { name: "New York",    short: "New York", tz: "America/New_York",    upload: 19, deliver: 8 },
    { name: "London",      short: "London",   tz: "Europe/London",       upload: 18, deliver: 12 },
    { name: "Sydney",      short: "Sydney",   tz: "Australia/Sydney",    upload: 18, deliver: 8 },
    { name: "Auckland",    short: "Auckland", tz: "Pacific/Auckland",    upload: 18, deliver: 8 }
  ]
};
