import { describe, expect, it } from "vitest"
import { findClassProblem } from "./find-class-problem"

describe("findClassProblem accepts", () => {
  it.each([
    // From shadcn's own files
    "[&_svg:not([class*='size-'])]:size-4",
    "has-data-[icon=inline-end]:pr-2",
    "group-data-[size=sm]/card:text-sm",
    "*:data-[slot=select-value]:line-clamp-1",
    "rounded-[min(var(--radius-md),10px)]",
    "[--card-spacing:--spacing(4)]",
    "px-(--card-spacing)",
    "bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
    "[a]:hover:bg-primary/80",
    "-mx-4",
    "before:content-['']",
    // What a developer can type
    "h-11!",
    "!h-11",
    "h-[calc(100dvh-var(--header)-2rem)]",
    "w-[calc(100%-2*(1rem+1px))]",
    "text-[clamp(1rem,2.5vw,2rem)]",
    "w-[calc(100%-max(1rem,env(safe-area-inset-left)))]",
    "bg-[#ff5500]/50",
    "bg-[oklch(0.7_0.1_200/50%)]",
    "bg-[oklch(from_var(--primary)_calc(l-min(0.1,l))_c_h)]",
    "bg-(--brand)/20",
    "bg-(image:--glow)",
    "bg-[linear-gradient(to_right,var(--primary)_0%,transparent)]",
    "bg-linear-[25deg,red_5%,yellow_60%]",
    "shadow-[0_0_0_1px_rgb(0_0_0/0.1),inset_0_1px_--alpha(var(--ring)/50%)]",
    "text-[theme(colors.red.500)]",
    "grid-cols-[repeat(auto-fit,minmax(0,1fr))]",
    "ease-[cubic-bezier(0.2,0,0,1)]",
    "[transform:translate3d(0,0,0)_rotateX(10deg)]",
    "backdrop-filter-[blur(4px)_saturate(1.5)]",
    "[clip-path:polygon(0_0,100%_0,50%_100%)]",
    "[mask-type:luminance]",
    "content-[attr(data-label)]",
    "content-['Say_hi?']",
    "has-[>svg]:pl-2",
    "has-[[data-slot=icon]]:gap-1",
    "nth-[2n+1]:bg-muted",
    "[&:nth-child(2n+1_of_.a)]:h-8",
    "[&:is(a,button):hover]:underline",
    "[&_a[href$=pdf]]:underline",
    "[&_a[href^='https:']]:underline",
    "supports-[display:grid]:grid",
    "supports-[selector(:has(a))]:grid",
    "supports-[not(color:oklch(0_0_0))]:grid",
    "@container/card",
    "@md:flex",
    "@max-md/card:flex",
    "@[400px]:flex",
    "not-@md:hidden",
    "max-[400px]:hidden",
    "[@media(width<=40rem)]:hidden",
    "[@media(400px<=width_<_60rem)]:hidden",
    "[@media_(hover:hover)_and_(pointer:fine)]:h-8",
    "[@supports_not_(color:color(display-p3_0_0_0))]:hidden",
    "[@container_card_style(--wide:1)]:flex",
    "group-hover/button:[@starting-style]:opacity-0",
    // Not known to Tailwind, but not harmful either
    "h-huge",
    "cn-button",
    `h-[${"1".repeat(495)}]`,
  ])("%s", (className) => {
    expect(findClassProblem(className)).toBeNull()
  })
})

describe("findClassProblem says what is wrong with", () => {
  it.each([
    ["a double quote", `x"onClick={alert(1)}`, "has a double quote in it"],
    ["a backslash", "MARK\\", "has a backslash in it"],
    ["an escaped address", String.raw`bg-[\75rl(//a.b)]`, "a backslash"],
    ["a brace", "h-8}", `has "}" in it`],
    ["a semicolon", "h-8;", `has ";" in it`],
    ["an HTML entity", "&quot;", `has ";" in it`],
    ["a template string", "h-[${1+1}]", `has "$" in it`],
    ["a backtick", "`h-8`", "has a backtick in it"],
    ["the end of a style sheet", "[&</style>]:h-8", `has "<" in it`],
    ["the start of an HTML comment", "<!--", `has "<" in it`],
    ["another alphabet", "tехt-sm", `has "е" in it`],
    ["an emoji", "content-['🎨']", `has "🎨" in it`],
    ["a control character", "h-8\u0000", "an invisible character"],
    ["text that is shown backwards", "h-8\u202e", "an invisible character"],
    ["a space without a width", "h-\u200b8", "an invisible character"],
    ["half of an emoji", "h-\ud83c", "an invisible character"],
    ["the start of a comment", "h-8/*", "is not a complete class"],
    ["the end of a comment", "*/h-8", "is not a complete class"],
    ["a bracket that stays open", "h-[calc(1px]", "is not a complete class"],
    ["a bracket that nothing opened", "h-8]", "is not a complete class"],
    ["a quote that stays open", "content-['a]", "is not a complete class"],
    ["a huge class", "h-".repeat(300), "is too long"],
  ])("%s", (_case, className, message) => {
    expect(findClassProblem(className)).toContain(message)
  })

  it.each([
    "bg-[url(https://a.b/c.png)]",
    "bg-[URL(//a.b/c.png)]",
    "bg-[Url('//a.b/c.png')]",
    "bg-[_url(//a.b)]",
    "bg-[x_url(//a.b)]",
    "bg-[1-url(//a.b)]",
    "bg-[-url(//a.b)]",
    "bg-[linear-gradient(red,red),url(//a.b)]",
    "bg-[var(--x,url(//a.b))]",
    "[--x:url(//a.b)]",
    "[background:url(//a.b)]",
    "supports-[background:url(//a.b)]:h-8",
    "content-['bg-[url(//a.b)]']",
    "bg-[image-set('https://a.b/c.png'_1x)]",
    "bg-[image:-webkit-image-set('https://a.b'_1x)]",
    "bg-(image:--x,image-set('https://a.b'_1x))",
    "bg-[src('https://a.b')]",
    "bg-[image('https://a.b')]",
    "bg-[image:-webkit-cross-fade(var(--a),var(--b),50%)]",
    "bg-[element(#a)]",
    "bg-[paint(a)]",
    "[&_a]:bg-[url-prefix(//a.b)]",
  ])("a class that could load something: %s", (className) => {
    expect(findClassProblem(className)).toMatch(
      /uses ".+\(\)"\. A class can only use functions that cannot load anything/
    )
  })

  it.each([
    "[@import_'https://a.b/c.css']:h-8",
    "[@IMPORT_'https://a.b/c.css']:h-8",
    "[_@import_'https://a.b/c.css']:h-8",
    "hover:[@import_'https://a.b/c.css']:h-8",
    "[@font-face]:[font-family:a]",
    "[@namespace_'https://a.b']:h-8",
    "[@plugin_'a']:h-8",
    "[@source_'a']:h-8",
    "[@layer_base]:h-8",
    "[@]:h-8",
  ])("another at-rule than a condition: %s", (className) => {
    expect(findClassProblem(className)).toContain(
      "A class can only use @media, @supports, @container and @starting-style."
    )
  })

  it("in one line, however long the class is", () => {
    const problem = findClassProblem(`${"\n".repeat(1e5)}`)

    expect(problem?.length).toBeLessThan(400)
    expect(problem).not.toContain("\n")
  })
})
