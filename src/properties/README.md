One adapter per visual control. Each reads and writes one property in a rule's class list.
May depend on `domain`. No React.

```ts
const [usual, hover] = statesOf("cn-button-size-default")

height.read("h-8 hover:h-9", hover) // { amount: 9, unit: "spacing" }
height.write("h-8 hover:h-9", hover, { amount: 11, unit: "spacing" }) // "h-8 hover:h-11"
height.read("h-8 hover:h-9", inDark(hover)) // null
```

- `property-groups.ts` lists all properties, in the groups and the order of the panel.
- `kind` says what the values are, and so which control a property needs: `length`, `pixels` or `radius`.
- `read` gives null if the list says nothing about the property in this state. It gives a `CustomValue` if there is a value that no control can show, such as `h-fit`. Tell them apart with `isCustom`. `write` replaces both.
- `write` with null removes the property in this state. Then the part looks as in the default state, and in dark mode as in light mode. In the default state, the component's other rules decide, or the browser.
- Writing back what was read changes nothing, not even a space.
- `findShown` says which classes a control shows, for "Other classes".

## States

`statesOf(ruleId)` gives the states to offer for a part, the default one first. `states.ts` has the one table for this. It says which modifier works on each element, because that depends on the attributes that Base UI sets: a disabled button matches `disabled:`, a disabled checkbox only `data-disabled:`. A state can be there without any class for it yet.

- Dark mode is part of a state: `inDark(state)` is the same state in dark mode. `hasDarkValue` says whether a property needs a row for it.
- `optional` has modifiers that the part's usual look can have too. The select's height is in `data-[size=default]:h-8`, so that is what the control shows and changes. A new value for another state gets the modifier as well, or the usual look would win.
- Anything else is no state, such as `has-data-[icon=inline-end]:`, `data-[size=sm]:` or `file:`. Those classes are in "Other classes".

A new component needs a line in the table if it has more than a default state. Look at the attributes that it has in a browser, not only at its classes.

## Other classes

`readOtherClasses` gives the classes that no control shows, and `writeOtherClasses` puts what someone typed in their place. Both work out what the controls show from the properties, so a new property takes its classes out of the field by itself.

- A class that a control can show leaves the field once it is typed, and replaces the one that the control showed before.
- `size-8` is in the field although the height shows it, because no control has the width.
- While someone types, start from the class list of before each time. The comment there says why.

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
