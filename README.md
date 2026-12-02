# Design by Sanne Astro Website

Nieuwe Astro-site voor Design by Sanne.

## Ontwikkelen

```bash
pnpm install
pnpm run dev
```

## Build

```bash
pnpm run build
```

## Keystatic

Gebruik Node.js 24. Voor lokale contentbewerking start je de ontwikkelserver:

```bash
pnpm run dev
```

Daarna open je `/keystatic`.

Keystatic beheert de content van Home, Diensten, Over mij en Contact. Ook de
gedeelde contactgegevens, social links en link naar de algemene voorwaarden zijn
bewerkbaar via `Site-instellingen`.

De online editor en CMS-API zijn tijdelijk uitgeschakeld. De site leest de
bestaande contentbestanden uit Git. Zet `hostedCmsEnabled` in `astro.config.mjs`
pas aan nadat de GitHub App-rechten, repositoryselectie en toegangscontrole zijn
geverifieerd.

Bij herinschakeling gebruikt productie de bestaande Vercel-variabelen
`KEYSTATIC_MODE=github` en `PUBLIC_KEYSTATIC_MODE=github`. Wijzigingen die via
`/keystatic/` worden opgeslagen, komen in GitHub terecht en starten daarna een
nieuwe Vercel-deployment. Start GitHub-aanmelding via `https://designbysanne.nl/keystatic` met de bestaande, geïnstalleerde GitHub App. Beheer nieuwe appinstallaties in GitHub.

Vercel Preview publiceert alleen de publieke site. Test lokaal in een aparte checkout als je Keystatic-content wilt opslaan zonder een productiedeployment te starten.
