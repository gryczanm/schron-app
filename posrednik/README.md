# Pośrednik lotów

Przekazuje dane adsb.lol do warstwy „Samoloty na żywo” (ADR-0004). Lokalnie nie jest potrzebny: w `npm run dev` zastępuje go serwer Vite.

Działa pod adresem `https://schron-app-loty.schron-app.workers.dev` na koncie Cloudflare Mateusza Gryczana. Po zmianie w `loty.js` trzeba go wdrożyć ponownie: `npx wrangler deploy` w tym folderze.

## Klucz adsb.lol (zalecany)

Bez klucza limit to 500 zapytań na dobę, dzielony z innymi użytkownikami Cloudflare. Darmowy klucz daje 1000 tylko dla nas: formularz jest pod [adsb.lol/request](https://www.adsb.lol/request). Klucz zapisz poleceniem `npx wrangler secret put ADSB_LOL_KLUCZ`, nigdy w repozytorium.

## Uruchomienie od zera

1. Załóż darmowe konto na cloudflare.com.
2. W tym folderze uruchom `npx wrangler login`, a potem `npx wrangler deploy`. Na końcu wypisze adres `https://schron-app-loty.<konto>.workers.dev`.
3. Na GitHubie: **Settings → Secrets and variables → Actions → Variables → New repository variable**, nazwa `LOTY_URL`, wartość to ten adres.
4. Uruchom ponownie workflow „GitHub Pages”.

Bez zmiennej `LOTY_URL` aplikacja działa normalnie, tylko bez sekcji z samolotami. Przy zmianie adresu strony dopisz go do `DOZWOLONE` w `loty.js`.
