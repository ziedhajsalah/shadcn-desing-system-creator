The home page. It is rendered on the server, and has to be useful without JavaScript.
May depend on `domain`, `catalog`, `components`, `saved-designs` and `lib`. Uses storage through its interface only.

- `home-page.tsx` puts the parts below in order. `routes/index.tsx` gives it the catalog and the repository.
- `your-designs.tsx` lists the saved designs. Someone who has none does not see it.
- `starting-styles.tsx` offers every style of the catalog. A style that is added there shows here too. `open-file-button.tsx` next to it opens a design from a file, and is not there without JavaScript.
- `style-picture.tsx` shows a few components in a style.
- `what-you-can-do.tsx` says what the app does. Only write what it does today.

The name of the app is in `lib/app-name.ts`. `PageTitle` in `lib/page-title.tsx` gets the focus when someone comes from the editor, so that a screen reader says where they are.

## Why nothing moves when the designs appear

The server cannot know the designs, so its HTML has an empty, hidden list. A small script in that HTML counts them before the browser shows the page, and makes the list visible and as high as it will be. React fills it in later. Someone who comes from the editor gets the designs from the route's loader, so they are there at once.

`e2e/home.spec.ts` compares the page before and after React takes over.

## How the pictures work

The components are the catalog's own, in its newest version. Each gets the classes of its rules, as an install writes them, and the theme is in CSS variables on the element around them. So there is no stylesheet that could change the rest of the page. For this, `styles.css` lets Tailwind read the catalog.

The pictures only have the font Geist, which this page loads for itself. For the fonts of the other styles they show a font of the computer: `styles.css` would have to load those. Shadows that are not Tailwind's own would not show either, but no style has one.
