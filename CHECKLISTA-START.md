# Checklista: strona online

Kolejność ma znaczenie. Szczegóły kroków są w README.md.

## A. Konta (ok. 20 min)
- [ ] **GitHub**: załóż konto na github.com (darmowe).
- [ ] **Vercel**: na vercel.com zaloguj się przez GitHub.
- [ ] **Resend**: załóż konto na resend.com (darmowe do 3000 maili/mies.). Wejdź w API Keys → Create API Key i zapisz klucz u siebie.
- [ ] **Bunny**: załóż konto na bunny.net (płatne za zużycie, przy kilku filmach to grosze).
- [ ] **Domena**: kup `keygrademedia.com` (Cloudflare, Namecheap albo Porkbun, ok. $10–15/rok).

## B. Strona na Vercelu (ok. 15 min)
- [ ] Rozpakuj `keygrade-site.zip`.
- [ ] Na GitHubie: New repository → `keygrade-site` → Add file → Upload files. Przeciągnij **zawartość** folderu (index.html, api, assets, media…), nie sam folder. Na końcu Commit.
- [ ] Na Vercelu: Add New → Project → wybierz repo → Framework Preset: **Other** → Deploy.
- [ ] Otwórz adres `….vercel.app` i sprawdź stronę na komputerze i telefonie.

## C. Formularz (ok. 10 min)
- [ ] Na Vercelu: Settings → Environment Variables. Dodaj `RESEND_API_KEY`, `LEAD_TO_EMAIL` (mail na zgłoszenia) i `ALLOWED_ORIGINS`.
- [ ] Deployments → … → Redeploy.
- [ ] Wyślij testowe zgłoszenie z zaznaczonym „private sample reel”. Mail ze zgłoszeniem musi dojść z `[Private reel]` w temacie.

## D. Domena (ok. 15 min + czekanie)
- [ ] Na Vercelu: Settings → Domains → dodaj `keygrademedia.com` i `www`.
- [ ] U rejestratora ustaw rekordy DNS dokładnie takie, jakie pokazuje Vercel. Zmiana działa po kilku minutach, czasem do 24 h. HTTPS Vercel włącza sam.
- [ ] W Resend: Domains → dodaj `keygrademedia.com` → wpisz pokazane rekordy DNS. Po weryfikacji ustaw na Vercelu `LEAD_FROM_EMAIL` = `Keygrade Leads <leads@keygrademedia.com>` i zrób Redeploy.

## E. Pełne filmy (ok. 30 min, głównie upload)
- [ ] W Bunny: Stream → Add Video Library. W ustawieniach kodowania włącz rozdzielczości do 2160p.
- [ ] Wgraj 6 masterów + pełny showreel, jeśli go masz.
- [ ] Security → Allowed domains: `keygrademedia.com`.
- [ ] Skopiuj z każdego filmu **HLS Playlist URL** i podeślij mi listę (albo sam wklej linki w `site-config.js` w polu `source`). Kafelki staną się klikalne.

## F. Prywatny reel
- [ ] Przygotuj jeden link do prywatnego reela: niepubliczny film w Bunny, Vimeo z hasłem albo Frame.io.
- [ ] Zapisz gotową odpowiedź mailową z tym linkiem, żeby na `[Private reel]` odpisywać w minutę.

## G. Przed ogłoszeniem
- [ ] Ceny na stronie = ceny na grafice z cennikiem.
- [ ] FAQ obiecuje tylko to, co robisz: rush przed 9:00 CET, faktury w USD/AUD/NZD/GBP, usuwanie materiału po 30 dniach, poprawki przez Frame.io lub Loom.
- [ ] Nazwy domów w portfolio są poprawne (Twilight estate, Modern farmhouse, Modern craftsman).
- [ ] Na Instagramie: nowy avatar, link do `keygrademedia.com` w bio, post z cennikiem.
- [ ] Stara `keygrademedia.com.pl`: ustaw przekierowanie na nową domenę. W Vercelu dodaj ją jako Redirect albo zrób to u rejestratora. Rób to dopiero, gdy nowa strona działa.

## Koszty
| Co | Ile |
|---|---|
| Domena | ok. $10–15 / rok |
| Vercel | $0 (plan Hobby). Regulamin Vercela przeznacza go do użytku niekomercyjnego, dla firmy formalnie potrzebny jest Pro: $20 / mies. |
| Resend | $0 do 3000 maili / mies. |
| Bunny Stream | kilka $ / mies. przy kilku filmach |
