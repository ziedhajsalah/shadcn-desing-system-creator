What the home page and the editor both do with saved designs: list them, and add one from a file.
May depend on `domain`, `catalog`, `components` and `storage`. Gets the repository from whoever uses it.

- `saved-design-row.tsx` turns the answer of `DesignRepository.list` into one list, with the designs that cannot be read at the end, and shows one of them: its name, the style it started from, and when it changed.
- `saved-design-links.tsx` is that list as links to the editor.
- `useOpenFile` lets someone choose a file, and opens the design in it or says why that does not work. `openFile` is the part without a browser.
- `explain-file-error.ts` has the texts for a file that cannot be opened. A new `DesignErrorCode` gets the general text, with its own message below it. Add it to `EXPLANATIONS` if there is something better to say.
- `saveAsNew` saves a design next to the others, under a name that is not taken.

## Open a file

A file always becomes a new design. It never changes one that is there, also when the file was made from that one: nobody expects to lose edits by opening something.

It is saved at once, and not at the first edit as a design from a link. Someone who chooses a file wants to have it here. A link is often only looked at.
