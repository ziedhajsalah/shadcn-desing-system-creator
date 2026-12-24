/**
 * The CSS functions that a class can use, in lower case. None of them loads
 * anything. `url()` is not the only one that does: `image-set("https://…" 1x)`
 * needs no `url()`, and browsers get new ones. So this lists what is allowed.
 *
 * To add one, make sure that it takes no address.
 */
export const ALLOWED_FUNCTIONS: ReadonlySet<string> = new Set([
  // Variables and Tailwind's own `theme()`, `--theme()`, `--spacing()` and
  // `--alpha()`. A browser never uses the text of `attr()` as an address.
  ...["var", "env", "attr", "theme", "spacing", "alpha"],
  // Numbers and sizes
  ...["calc", "calc-size", "min", "max", "clamp", "round", "mod", "rem"],
  ...["abs", "sign", "sin", "cos", "tan", "asin", "acos", "atan", "atan2"],
  ...["pow", "sqrt", "hypot", "log", "exp", "anchor", "anchor-size"],
  ...["sibling-index", "sibling-count"],
  ...["minmax", "fit-content", "repeat", "counter", "counters"],
  // Colours
  ...["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch"],
  ...["color", "color-mix", "light-dark", "contrast-color"],
  ...["linear-gradient", "radial-gradient", "conic-gradient"],
  ...["repeating-linear-gradient", "repeating-radial-gradient"],
  "repeating-conic-gradient",
  // Transforms
  ...["matrix", "matrix3d", "perspective"],
  ...["rotate", "rotatex", "rotatey", "rotatez", "rotate3d"],
  ...["scale", "scalex", "scaley", "scalez", "scale3d"],
  ...["skew", "skewx", "skewy"],
  ...["translate", "translatex", "translatey", "translatez", "translate3d"],
  // Filters
  ...["blur", "brightness", "contrast", "drop-shadow", "grayscale"],
  ...["hue-rotate", "invert", "opacity", "saturate", "sepia"],
  // Movement
  ...["cubic-bezier", "linear", "steps", "scroll", "view"],
  // Shapes
  ...["circle", "ellipse", "inset", "path", "polygon", "rect", "xywh"],
  ...["shape", "superellipse"],
  // Selectors
  ...["not", "is", "where", "has", "lang", "dir", "state"],
  ...["host", "part", "slotted", "picker"],
  ...["nth-child", "nth-last-child", "nth-of-type", "nth-last-of-type"],
  // Conditions of `@supports` and `@container`
  ...["selector", "style", "scroll-state"],
])

/** The at-rules that a class can use, in lower case. They are all conditions. */
export const ALLOWED_AT_RULES: ReadonlySet<string> = new Set([
  "media",
  "supports",
  "container",
  "starting-style",
])
