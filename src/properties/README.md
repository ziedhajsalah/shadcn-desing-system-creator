One adapter per visual control. Each reads and writes one property in a rule's class list.
May depend on `domain`. No React.

```ts
const state = { modifiers: ["hover"], optional: [], isDark: false }

height.read("h-8 hover:h-9", state) // { amount: 9, unit: "spacing" }
height.write("h-8 hover:h-9", state, { amount: 11, unit: "spacing" }) // "h-8 hover:h-11"
height.read("h-8 hover:h-9", inDark(state)) // null
```

- `property-groups.ts` lists all properties, in the groups and the order of the panel.
- `kind` says what the values are, and so which control a property needs: `length`, `pixels` or `radius`.
- `read` gives null if the list says nothing about the property in this state. It gives a `CustomValue` if there is a value that no control can show, such as `h-fit`. Tell them apart with `isCustom`. `write` replaces both.
- `write` with null removes the property in this state. Then the part looks as in the default state, and in dark mode as in light mode. In the default state, the component's other rules decide, or the browser.
- Writing back what was read changes nothing, not even a space.
- `findShown` says which classes a control shows, for "Other classes".

## Lengths

`length.ts` turns a `Length` into the pixels to show, and typed pixels into a `Length`. Both take the theme's spacing. `pixelsToLength` prefers a step of the scale: 44 pixels are `h-11`, which follows the spacing as the rest of the style does. A size that is no step of the spacing now stays fixed, as in `h-[44px]`. So the control always shows what was typed.

## When several classes set a property

`cn` decides which class replaces which, as in an installed component. `utility/utility-parts.ts` asks it, so there is no list of Tailwind's conflicts here.

| Classes     | Value                        | With a new value               | Without one |
| ----------- | ---------------------------- | ------------------------------ | ----------- |
| `h-8 h-9`   | `9`, the last one            | `h-11`                         |             |
| `h-8! h-9`  | `8`, because of the `!`      | `h-11!`                        |             |
| `size-8`    | `8`                          | `size-8 h-11`: the width stays | `w-8`       |
| `p-4`       | `4`, horizontal and vertical | `p-4 px-6`                     | `py-4`      |
| `px-2 pr-4` | custom                       | `px-6`                         |             |
| `border-t`  | `1` pixel                    | `border-t-3`: only this side   |             |

## Add a property

Add a file with an adapter, and a line in `property-groups.ts`. `createUtilityAdapter` makes one for any property that has a Tailwind utility. `exampleValue` tells utilities with the same start apart: with `"0"`, `border` has the widths, and `border-input` is something else.

`properties.test.ts` runs every property through the shared suite. A new `kind` needs sample values there, and a control in the editor.
