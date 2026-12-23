One adapter per visual control. Each reads and writes one property in a rule's class list.
May depend on `domain`. No React.

```ts
const [usual, hover] = statesOf("cn-button-size-default")

height.read("h-8 hover:h-9", hover) // { amount: 9, unit: "spacing" }
height.write("h-8 hover:h-9", hover, { amount: 11, unit: "spacing" }) // "h-8 hover:h-11"
height.read("h-8 hover:h-9", inDark(hover)) // null
```

- `property-groups.ts` lists all properties, in the groups and the order of the panel.
- `kind` says what the values are, and so which control a property needs. The table below has them all.
- `read` gives null if the list says nothing about the property in this state. It gives a `CustomValue` if there is a value that no control can show, such as `h-fit`. Tell them apart with `isCustom`. `write` replaces both.
- `write` with null removes the property in this state. Then the part looks as in the default state, and in dark mode as in light mode. In the default state, the component's other rules decide, or the browser.
- Writing back what was read changes nothing, not even a space.
- `findShown` says which classes a control shows, for "Other classes".
- `isRare` is for a property that only a few parts have, such as the spacing of a card. `isOffered` then says whether the panel has a row for it.

`changeProperty` is `write` for an editor that knows the starting style: the starting value also gets its old class and place back, so a part that was reset is equal to the start, letter by letter. `readInherited` says what a part looks like in a state without a value of its own, and gives null when that is not certain.

## States

`statesOf(ruleId)` gives the states to offer for a part, the default one first. `states.ts` has the one table for this. It says which modifier works on each element, because that depends on the attributes that Base UI sets: a disabled button matches `disabled:`, a disabled checkbox only `data-disabled:`. A state can be there without any class for it yet.

- Dark mode is part of a state: `inDark(state)` is the same state in dark mode. `hasDarkValue` says whether a property needs a row for it.
- `optional` has modifiers that the part's usual look can have too. The select's height is in `data-[size=default]:h-8`, so that is what the control shows and changes. A new value for another state gets the modifier as well, or the usual look would win.
- A size that has no rule of its own is one more state: a small card has the state "small". Its modifier differs from part to part, because only the card itself has the attribute.
- Anything else is no state, such as `has-data-[icon=inline-end]:` or `file:`. Those classes are in "Other classes".

A new component needs a line in the table if it has more than a default state. Look at the attributes that it has in a browser, not only at its classes.

## Other classes

`readOtherClasses` gives the classes that no control shows, and `writeOtherClasses` puts what someone typed in their place. Both work out what the controls show from the properties, so a new property takes its classes out of the field by itself.

- A class that a control can show leaves the field once it is typed, and replaces the one that the control showed before.
- `size-8` is not in the field, because the control for the height has the width too. A width of its own is in the field, such as the `w-10` in `size-8 w-10`.
- While someone types, start from the class list of before each time. The comment there says why.

## Values

| `kind`        | Value                                | For people                                            |
| ------------- | ------------------------------------ | ----------------------------------------------------- |
| `length`      | `{ amount: 9, unit: "spacing" }`     | Pixels, see "Lengths"                                 |
| `pixels`      | `3`                                  | Pixels                                                |
| `radius`      | `{ step: "lg" }` or `{ pixels: 10 }` | `RADIUS_STEPS`                                        |
|               | `{ step: "md", limit: 10 }`          | "Medium", at most 10 pixels                           |
| `color`       | `{ color: "primary", opacity: 80 }`  | The theme's colours, `FIXED_COLORS`, opacity in %     |
|               | `{ color: "transparent" }`           | No colour                                             |
| `font-size`   | `{ step: "sm", lineHeight: null }`   | `FONT_SIZE_STEPS`                                     |
|               | `{ pixels: 12.8, lineHeight: null }` | Pixels, for a size that is no step                    |
| `font-weight` | `"medium"`                           | `FONT_WEIGHTS`                                        |
| `percent`     | `-2.5`                               | Percent of the font size, as Figma has letter spacing |
| `opacity`     | `50`                                 | Percent, from 0 to 100                                |
| `shadow`      | `"md"`                               | `SHADOW_STEPS`: only those of the theme               |

- Small buttons have a radius with a limit, `rounded-[min(var(--radius-md),10px)]`, so that they do not become pills when the theme's radius is large. A control shows the limit. Only `changeProperty` brings back one that was replaced.
- An opacity of 0 is not the same as no colour: the colour is still there when the opacity goes up again.
- `text-sm/6` has a line height of its own, and `lineHeight` is `"6"`. A control for the size has to keep it, and to show it, because "Other classes" does not. A class such as `leading-6` is not part of the font size, and stays.
- A ring without a colour has the colour of the text. So `ring-width` needs `ring-color` next to it. In the default state, a ring is the line around a card, a menu or a dialog.
- `ring-[3px]` and `ring-3` are the same value, and `write` makes `ring-3`. The catalog has both. To go back to exactly the text of the starting style, use `changeProperty`.

## Lengths

`length.ts` turns a `Length` into the pixels to show, and typed pixels into a `Length`. Both take the theme's spacing. `pixelsToLength` prefers a step of the scale: 44 pixels are `h-11`, which follows the spacing as the rest of the style does. A size that is no step of the spacing now stays fixed, as in `h-[44px]`. So the control always shows what was typed. `variableLengthNotation` writes the same two into a CSS variable: `--spacing(4)` or `16px`.

`radiusToPixels` and `fontSizeToPixels` do the same for the steps of those two.

## When several classes set a property

`cn` decides which class replaces which, as in an installed component. `utility/utility-parts.ts` asks it, so there is no list of Tailwind's conflicts here. One edit asks the same about most classes hundreds of times, so `utility/remember.ts` keeps the answers.

| Classes       | Value                        | With a new value               | Without one |
| ------------- | ---------------------------- | ------------------------------ | ----------- |
| `h-8 h-9`     | `9`, the last one            | `h-11`                         |             |
| `h-8! h-9`    | `8`, because of the `!`      | `h-11!`                        |             |
| `size-8`      | `8`                          | `size-11`: it stays square     |             |
| `size-8 w-10` | `8`                          | `size-11 w-10`                 | `w-10`      |
| `size-8 h-9`  | `9`                          | `size-8 h-11`: the width stays | `w-8`       |
| `p-4`         | `4`, horizontal and vertical | `p-4 px-6`                     | `py-4`      |
| `px-2 pr-4`   | custom                       | `px-6`                         |             |
| `border-t`    | `1` pixel                    | `border-t-3`: only this side   |             |

`isRestTied` makes the difference between `size-8` and `p-4`: another control has the vertical padding, but none has the width. A new height for the hover state of a `size-8` is `hover:size-11`, for the same reason. `changesRest` says whether the width follows, so that the panel can tell.

A new class goes to the end, unless it would undo another one there. `text-sm` also sets a line height, so it goes before a `leading-6`.

## Add a property

Add a file with an adapter, and a line in `property-groups.ts`. `createUtilityAdapter` makes one for any property that has a Tailwind utility. `exampleValue` tells utilities with the same start apart: with `"0"`, `border` has the widths, and `border-input` is something else. `color-notation.ts` and `step-notation.ts` are for more than one property. For a CSS variable, `utility` is its name: `card-spacing.ts` edits `[--card-spacing:--spacing(4)]`.

`properties.test.ts` runs every property through the shared suite. A new `kind` needs sample values there, and a control in the editor.
