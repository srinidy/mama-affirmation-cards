# Mama Affirmation Cards

A quiet, mobile-first website for postpartum mothers. She picks how she feels, draws one card for the day, and can write herself a two-line note.

Live site: https://srinidy.github.io/mama-affirmation-cards/

There is no login, server or tracking. Notes and kept cards are saved only in the browser on her own phone.

## Before a wide launch

- **All 450 cards are first drafts written by AI (Claude).** The original card bank was not available when the site was built. Every card is marked `Draft` in the spreadsheet and needs a person's review.
- **Euphoric cards need a clinician's review.** Feeling very high while barely sleeping can be a warning sign after birth. They are marked in the `Notes` column.
- Have a clinician also read the cards where `Support referral` is `Yes`.
- Confirm the phone numbers in `src/components/SupportPanel.tsx` on the official sites.
- Set `INCLUDED_STATUSES` in `scripts/build-cards.ts` to `['Reviewed', 'Live']`, so that only reviewed cards are published.
- Remove the `noindex` line from `index.html` when search engines may list the site.

## Editing the cards

Edit `data/cards.xlsx`, save it under the same name, and push to `main`. The live site updates in a few minutes.

On github.com you can do this without any tools: open the `data` folder, choose **Add file > Upload files**, drop in your edited `cards.xlsx`, and commit to `main`.

- **Cards sheet:** one card per row. Write text in normal sentence case; the site shows it in capitals. Give every card a new, unique `ID`, and do not reuse old ones.
- **Moods sheet:** `Order` sets the order of the feelings. Add a mood here before using it on a card. Keep the `Total` row last. `Group` must be `Hold me gently` or `Let me savor this`.
- `Status` must be `Draft`, `Reviewed`, `Live` or `On canvas`.

The build stops, and the live site stays as it was, if an ID is used twice, a mood is not on the Moods sheet, a card has no text, or a status is misspelled. The **Actions** tab on GitHub shows the row to fix.

People who already have the site open see new cards the next time they open it.

## Running it locally

You need [Node.js](https://nodejs.org) 22.18 or newer.

```sh
npm install
npm run dev      # start the site and print its address
npm test         # run the tests
npm run build    # make the production site in dist/
```

`src/data/cards.json` is generated from the spreadsheet by each of these commands, so do not edit it.

## Deploying

Every push to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes to GitHub Pages. In a new copy of this repo, first go to **Settings > Pages > Build and deployment > Source** and choose **GitHub Actions**.

The site's address follows the repo name automatically.

## How the daily card works

Each phone saves a random seed, which shuffles every mood's cards into its own order. The site steps through that order by local date, so the same mood gives the same card all day, and nothing repeats until every card in that mood has been seen. Adding cards to a mood can move its place in the order.
