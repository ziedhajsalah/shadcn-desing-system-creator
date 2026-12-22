Installs a design into a real project with shadcn's CLI, the way a user does. Run it with `npm run test:install`. It takes about 20 seconds and needs the npm registry, but not shadcn's website.

- `project` is the target: a small app as `shadcn init` makes it with the `base-nova` style, plus a page that uses every component. The tests work on a copy in the system's temporary folder. `baseColor` in its `components.json` is empty, because the CLI would otherwise download that colour from shadcn's website.
- `test.ts` is Playwright's `test` with a `project` to install into. To compare another design, install it, build and open the result:

  ```ts
  test("…", async ({ project, page, baseURL }) => {
    await project.add(`${baseURL}/r/${payload}`)
    await project.runScript("build")
    await page.goto(await project.serve())
  })
  ```

When you update `shadcn` in the main `package.json`, update it here too.
