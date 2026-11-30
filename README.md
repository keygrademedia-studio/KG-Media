# Keygrade Media: strona www (v3)

Statyczna strona + jedna funkcja serwerowa (formularz). Bez buildu, bez zależności. Działa na Vercelu od razu.

```
keygrade-site/
├── index.html          treść: nagłówki, cennik, proces, FAQ
├── styles.css          wygląd
├── main.js             interakcje: timecode, zegary, oś czasu, przed/po, kalkulator, wideo, formularz
├── site-config.js      ← TU podmieniasz filmy, kadry przed/po, opinie, liczby, „o mnie”
├── api/lead.js         backend formularza (wysyła zgłoszenie na Twój mail przez Resend)
├── vercel.json         ustawienia Vercela
├── assets/
│   ├── logo-mark-black.svg / logo-mark-white.svg   znak (klucz)
│   ├── avatar-instagram.png                        avatar 1080×1080 na Instagram
│   ├── favicon.svg, apple-touch-icon.png
│   └── og-image.png                                obrazek przy wysyłaniu linku
└── media/              Twoje okładki, kadry przed/po, zdjęcia (małe JPG)
```

## Logo: „The Cut”
Klucz, którego zęby schodzą tonami od cieni do świateł, jak skala szarości przy gradingu.
- **Key**: nieruchomość, klucz do domu.
- **Cuts**: zęby klucza to po angielsku *cuts*. Cięcia montażowe też.
- **Grade**: cztery tony, od cienia do światła.

Napis „Keygrade” jest składany fontem **Geist** (darmowy, Google Fonts). Do druku i wizytówek wpisz go w Figmie fontem Geist Medium i zamień na krzywe.

---

## 0. Co już jest na stronie
- Portfolio: 6 Twoich realizacji. Każdy kafelek ma okładkę i 8-sekundowy podgląd bez dźwięku (`media/*.mp4`, ok. 1 MB każdy), który gra, gdy kafelek jest na ekranie.
- Tło hero: 18-sekundowa pętla z Bandon, estate i craftsman (`media/hero-loop.mp4`, 2,7 MB).
- Przed/po: 3 kadry z Bandon (wersja bez gradingu i po gradingu).
- Kafelek „More work under NDA” prowadzi do formularza z zaznaczonym „Also email me the private sample reel”. Mail ze zgłoszeniem ma wtedy w temacie **[Private reel]** i odsyłasz prywatny link.

**Pełne filmy (po kliknięciu):** wgraj mastery do Bunny Stream i wklej linki HLS w `site-config.js` w polu `source` danego kafelka. Kafelek sam stanie się klikalny. Dopóki pole jest puste, kafelek pokazuje tylko podgląd. Pełny showreel wklejasz w `showreel.full`, wtedy w hero pojawi się przycisk „Watch the showreel”.

## 1. Filmy w 4K bez wrzucania dużych plików
Filmów nie wrzucasz na Vercel. Hostujesz je w **Bunny Stream** (bunny.net), a strona je streamuje.
Jakość dobiera się sama: 4K na dużym ekranie, lżejsza wersja na telefonie.

1. bunny.net → **Stream** → **Add Video Library**. W ustawieniach kodowania zaznacz rozdzielczości do **2160p**.
2. Wgraj mastery w najwyższej jakości.
3. Z każdego filmu skopiuj **HLS Playlist URL** (`.../playlist.m3u8`) i **Thumbnail URL**.
4. W **Security** dodaj swoją domenę. Zostaw wyłączone „token authentication”.
5. Wklej linki do `site-config.js`:

```js
{ title: "Lakefront estate", meta: "Listing tour · 1:48 · drone, twilight", category: "tour", format: "h",
  poster: "https://vz-xxxx.b-cdn.net/ID/thumbnail.jpg", preview: true,
  source: { type: "hls", url: "https://vz-xxxx.b-cdn.net/ID/playlist.m3u8" } },
```

- `format`: `"h"` (16:9), `"v"` (9:16), `"wide"` (pełna szerokość). Najlepszy układ to h, v, v, h, wide.
- `category`: `"tour"`, `"reel"`, `"event"`. Z tego budują się filtry nad siatką.
- **Showreel w tle hero:** w `showreel.preview` daj krótką pętlę 10–20 s bez napisów, a w `showreel.full` pełny showreel. Gdy są puste, hero ma animowane „światło zmierzchu”.
- **Przed/po:** 2 kadry z tego samego ujęcia, 1920×1080 JPG, do 400 KB każdy, w `media/`. Wpisz je do `compare`. Możesz dać kilka (Exterior, Kitchen, Twilight), wtedy pojawią się zakładki.

## 2. Opinie, liczby, „Your editor”
W `site-config.js`:
- `stats`: tylko prawdziwe liczby, np. `{ value: "140+", label: "listings edited in 2026" }`
- `testimonials`: opinie z imieniem, studiem i miastem, za zgodą klienta
- `editor`: Twoje imię, zdjęcie (pionowe 4:5) i 2–3 zdania po angielsku

Pusta lista oznacza ukrytą sekcję. Strona nigdy nie pokaże wymyślonych danych.

## 3. Formularz (backend)
Zgłoszenie idzie do `api/lead.js`. Funkcja sprawdza dane, odsiewa boty (ukryte pole + limit 5 zgłoszeń na 10 minut z jednego IP) i wysyła Ci maila przez **Resend**. Odpowiedź na tego maila trafia od razu do klienta.

1. Załóż konto na **resend.com** → **API Keys** → **Create API Key**.
2. Vercel → Twój projekt → **Settings → Environment Variables** → dodaj:

| Nazwa | Wartość |
|---|---|
| `RESEND_API_KEY` | klucz z Resend |
| `LEAD_TO_EMAIL` | mail, na który mają przychodzić zgłoszenia |
| `ALLOWED_ORIGINS` | `https://keygrademedia.com,https://www.keygrademedia.com` |
| `LEAD_FROM_EMAIL` *(opcjonalnie)* | `Keygrade Leads <leads@keygrademedia.com>`, po zweryfikowaniu domeny w Resend |
| `LEAD_WEBHOOK_URL` *(opcjonalnie)* | webhook Slacka lub Discorda, jeśli chcesz natychmiastowe powiadomienie |

3. Po dodaniu zmiennych: **Deployments → … → Redeploy**.
4. Wyślij testowe zgłoszenie ze strony.

Bez `LEAD_FROM_EMAIL` Resend wysyła z adresu testowego, który dostarcza **tylko na mail Twojego konta Resend**. Na start wystarczy. Gdy zweryfikujesz domenę w Resend, ustaw `LEAD_FROM_EMAIL`.

## 4. Wrzucenie na Vercel
**GitHub + Vercel (polecam):**
1. github.com → **New repository** → `keygrade-site` → **Add file → Upload files** → przeciągnij **zawartość** folderu (razem z folderami `api`, `assets`, `media`) → **Commit**.
2. vercel.com → zaloguj się przez GitHub → **Add New… → Project** → wybierz repo → **Framework Preset: Other** → **Deploy**.
3. Dodaj zmienne środowiskowe z punktu 3 i zrób Redeploy.

Każda późniejsza zmiana w `site-config.js` na GitHubie publikuje się sama.

**Albo z terminala** (wymaga Node.js):
```bash
npm i -g vercel
```
```bash
cd keygrade-site && vercel --prod
```

## 5. Domena
1. Kup **keygrademedia.com**.
2. Vercel → **Settings → Domains** → dodaj `keygrademedia.com` (Vercel zaproponuje też `www` z przekierowaniem).
3. U rejestratora ustaw rekordy DNS **dokładnie takie, jakie pokazuje Vercel**. Zwykle: `A @ → 76.76.21.21` i `CNAME www → cname.vercel-dns.com`.
4. `keygrademedia.com.pl` dodaj w tym samym projekcie jako **Redirect to keygrademedia.com**. Zrób to dopiero, gdy nowa strona jest gotowa, bo stara wtedy zniknie.

Jeśli użyjesz innej domeny, podmień ją w `index.html` (canonical, og:url, og:image, JSON-LD) i w `ALLOWED_ORIGINS`.

## 6. Przed ogłoszeniem
- [ ] Wszystkie kafelki w portfolio mają link do pełnego filmu z Bunny.
- [ ] Kadry przed/po pochodzą z Twojego materiału.
- [ ] Testowe zgłoszenie z formularza doszło na maila.
- [ ] FAQ, cennik i oś czasu obiecują tylko to, co spełniasz: dostawę do rana, usuwanie materiału po 30 dniach, faktury w 4 walutach, rush przed 9:00 CET, poprawki przez Frame.io lub Loom (bez calli). Godziny dostaw zmieniasz w `site-config.js` → `cities`.
- [ ] Nowy avatar (`assets/avatar-instagram.png`) i link do nowej domeny w bio na Instagramie.

Po zmianie `styles.css` lub `main.js` podbij `?v=3` → `?v=4` w `index.html`, żeby przeglądarki pobrały nową wersję.
