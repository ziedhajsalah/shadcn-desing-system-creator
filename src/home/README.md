The home page. It is rendered on the server, and has to be useful without JavaScript.
May depend on `domain`, `catalog`, `components`, `saved-designs` and `lib`. Uses storage through its interface only.

- `home-page.tsx` puts the parts below in order. `routes/index.tsx` gives it the catalog and the repository.
- `your-designs.tsx` lists the saved designs. Someone who has none does not see it.
- `starting-styles.tsx` offers every style of the catalog, with a `style-card.tsx` for each. All of a card is one link. `open-file-button.tsx` next to the title opens a design from a file, and is not there without JavaScript.
- `style-picture.tsx` shows a few components in a style.
- `style-descriptions.ts` says what to look for in each picture.
- `what-you-can-do.tsx` says what the app does. Only write what it does today.

The name of the app is in `lib/app-name.ts`. `PageTitle` in `lib/page-title.tsx` gets the focus when someone comes from the editor, so that a screen reader says where they are.

"New design…" in the editor leads to the styles, with `CHOOSE_STYLE_LINK` from `lib/choose-style-link.ts`. The title above them has the focus then, and not the one of the page.

## Why nothing moves when the designs appear

The server cannot know the designs, so its HTML has an empty, hidden list. A small script in that HTML counts them before the browser shows the page, and makes the list visible and as high as it will be. React fills it in later. Someone who comes from the editor gets the designs from the route's loader, so they are there at once.

`e2e/home.spec.ts` compares the page before and after React takes over.

## How the pictures work

The components are the catalog's own, in its newest version. Each gets the classes of its rules, as an install writes them, and the theme is in CSS variables on the element around them. So there is no stylesheet that could change the rest of the page. For this, `styles.css` lets Tailwind read the catalog.

Shadows that are not Tailwind's own would not show, but no style has one. The pictures only show light: all styles but one have the same dark colours, so dark does not help to choose.

Every picture has the same height, so the names below line up. Where a column is too narrow for the real size, `--picture-scale` makes the whole picture smaller. A style whose card is higher than the others needs more height there. `e2e/style-pictures.spec.ts` checks that every card fits, and that it looks as in the preview.

`style-fonts.css` loads their fonts. Only this page has it, so the editor does not get it. The page can be read before they arrive, and nothing outside of the pictures moves when they do.

## When the catalog gets a style, or a style another font

- A new style shows here at once. Give it a line in `style-descriptions.ts`: a test fails until it has one.
- When a style starts with a font that is not in `style-fonts.css`, `style-fonts.test.ts` fails. Add its package there.
