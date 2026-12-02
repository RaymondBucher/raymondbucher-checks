# raymondbucher-checks

Automatikus ellenőrzések és adatok a [raymondbucher.com](https://raymondbucher.com) oldalhoz.
Külön repóban vannak, hogy az oldal repójába ne kerüljön napi commit. Nyilvános, mert minden adata amúgy is nyilvános.

| Mi | Mikor | Mit csinál |
|---|---|---|
| `beers.json` + `.github/workflows/beer-count.yml` | naponta, 02:00 UTC | Az Untappd-profil „Unique” száma, pontosan. Csak változáskor commitol, és akkor a Cloudflare Deploy Hookkal újraépíti az élő oldalt (az oldal buildje innen olvassa a számot). Hibánál nem ír semmit, és e-mail jön. |
| `.github/workflows/psi.yml` | hetente, hétfő 14:00 UTC | PageSpeed Insights mobilon, 3 mérés mediánja. Csak akkor fut hibára (és jön e-mail), ha valami 99 alá esik vagy a mérés nem sikerül. Kézi próba-riasztás: `test_alert`. |

Secretek (Settings → Secrets and variables → Actions):
- `DEPLOY_HOOK_MAIN`: a Cloudflare Deploy Hook URL-je (Workers & Pages → raymondbucher-com → Settings → Builds → Deploy Hooks, `main` ág).
- `PSI_KEY`: Google API-kulcs, csak a PageSpeed Insights API-ra korlátozva (Google Cloud projekt: raymondbucher-com, számlázás nélkül).

Nyilvános repóban a GitHub 60 nap commit nélkül leállítja az időzített futásokat; a sörszám-commitok ezt megelőzik.
