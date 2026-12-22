How saved designs show in a list. The home page and the editor both use it.
May depend on `components` and the types of `storage`.

- `saved-design-row.tsx` turns the answer of `DesignRepository.list` into one list, with the designs that cannot be read at the end, and shows one of them.
- `saved-design-links.tsx` is that list as links to the editor.
