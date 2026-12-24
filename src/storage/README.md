Where designs are saved.
May depend on `domain` only. No React, and no other `src` folder.

- `design-repository.ts` has the interface, `DesignRepository`, and the errors. The editor and the pages know nothing else.
- `browser/` keeps designs in the browser's `localStorage`, each under a key of its own.
- `declined-upgrades.ts` has the interface for the designs whose person does not want the newest shadcn files. It is not part of a design, because a link must not take it to someone else.
- `memory/` keeps them in memory, for tests.
- `design-repository-suite.ts` has the tests that every repository must pass.
- `create-id.ts` makes the id of a new design.
- `browser/count-designs-script.ts` counts the designs from a script in the HTML of a page, before the app has loaded.

`routes/-design-repository.ts` creates the one that the app uses. Routes import it from there and pass it on.

## Save somewhere else

Write another `DesignRepository`, run `describeDesignRepository` on it, and create it in `routes/-design-repository.ts`.

`localStorage` finishes a save that starts while the tab closes. A server may not: look at `editor/saving/save-with-page.ts` when you add one.

## What a repository promises

- It never throws. Each answer is a `Result`, and the `message` of an error is for people.
- `save` needs the revision of the version that the change is based on, or `null` for a new design. If another version is stored by now, or one that cannot be read, it changes nothing and says so.
- `list` also gives the designs that cannot be read, so that they do not seem to be gone. Only `remove` deletes one.

## List the designs on a page

```tsx
const saved = await designRepository.list()
if (saved.ok) {
  saved.value.designs // id, name, style, catalogVersion and changedAt, the last changed first
  saved.value.unreadable // id, name if known, and the error
}
```

Call it in the browser, for example in an effect. On the server the answer is the error "unavailable". `saved-designs/` shows the answer as a list, and `home/your-designs.tsx` does so without moving the page. These links open the editor:

```tsx
<Link to="/editor" search={{ design: id }} />
<Link to="/editor" search={{ style: "nova" }} /> // starts a new design
```
