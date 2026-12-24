const STEPS = [
  {
    title: "Change the look",
    text: "Set the colours, radius, spacing, fonts and shadows, and the look of each component. You can undo every change.",
  },
  {
    title: "See it live",
    text: "The preview shows each change at once, in light and dark, and on example pages.",
  },
  {
    title: "Take it to code and Figma",
    text: "Run one command, download a zip, or paste the CSS. Figma imports the theme as variables. Your project needs shadcn/ui with Base UI, and Tailwind CSS v4.",
  },
  {
    title: "Come back to it",
    text: "Your designs are saved in this browser. You do not need an account. To open one in another browser, use its link or its file.",
  },
] as const

export function WhatYouCanDo() {
  return (
    <section
      aria-labelledby="what-you-can-do"
      className="grid grid-cols-1 gap-4 border-t pt-8"
    >
      <h2 id="what-you-can-do" className="text-base font-medium">
        What you can do
      </h2>
      <ul className="grid gap-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ title, text }) => (
          <li key={title} className="grid content-start gap-1 sm:pr-4">
            <h3 className="font-medium">{title}</h3>
            <p className="text-pretty text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
