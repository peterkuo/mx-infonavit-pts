# MX Infonavit & Mortgage

A region-specific offline calculator for Mexico (**MX**) covering **Subcuenta de Vivienda** 5% employer contribution projections, **Infonavit vs. Bank** mortgage comparisons (using the 2026 INEGI UMA differentiated rate table from 3.69% to 10.45% and optional ongoing 5% principal prepayments), and **30% DTI** affordability checks. Runs 100% locally in your browser with integer centavo precision and A4 print support.

> **Disclaimer**: Reference estimate only based on 2025–2026 Infonavit rules and INEGI UMA ($117.31 MXN/day effective Feb 1, 2026). Not official legal, tax, or credit advice. Verify your exact prequalification at *Mi Cuenta Infonavit*.

## Features

- **5% Subcuenta de Vivienda Projection**: Bimonthly 5% employer deposits compounded over your saving horizon (0–10 years) with configurable annual yield.
- **Infonavit vs. Bank Comparison**: Automatically maps your IMSS monthly salary against 2026 UMA ($3,566.22 MXN/mo) to Infonavit's fixed rate table (3.69%–10.45%), applies Subcuenta toward your down payment, and models ongoing 5% employer *abono a capital*.
- **30% DTI Affordability Check**: Evaluates housing + existing debt against the 30% safe ceiling and calculates your estimated maximum safe home price.
- **Bilingual Beta UI (`es` / `en`) & A4 Print**: Language selector inside Help (`?`), zero external CDNs, and clean A4 print layout (`Print / A4`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/mx-infonavit-pts/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes can use their last complete copy offline.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file HTML copy.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
