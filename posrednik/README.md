# Pośrednik lotów

Przekazuje dane adsb.fi do warstwy „Samoloty na żywo” (ADR-0004). Lokalnie nie jest potrzebny: w `npm run dev` zastępuje go serwer Vite.

## Uruchomienie dla GitHub Pages

1. Załóż darmowe konto na cloudflare.com.
2. W tym folderze uruchom `npx wrangler login`, a potem `npx wrangler deploy`. Na końcu wypisze adres `https://schron-app-loty.<konto>.workers.dev`.
3. Na GitHubie: **Settings → Secrets and variables → Actions → Variables → New repository variable**, nazwa `LOTY_URL`, wartość to ten adres.
4. Uruchom ponownie workflow „GitHub Pages”.

Bez zmiennej `LOTY_URL` aplikacja działa normalnie, tylko bez sekcji z samolotami. Przy zmianie adresu strony dopisz go do `DOZWOLONE` w `loty.js`.
