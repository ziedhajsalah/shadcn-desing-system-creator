# shadcn-desing-system-creator

## Development

You need Node 22.13 or later.

```bash
npm install
npm run dev # http://localhost:3000
```

| Command                | What it does                                              |
| ---------------------- | --------------------------------------------------------- |
| `npm run typecheck`    | Check types                                               |
| `npm run lint`         | Run ESLint                                                |
| `npm run format:check` | Check formatting. `npm run format` fixes it               |
| `npm run test`         | Run the unit tests (Vitest)                               |
| `npm run test:e2e`     | Run the browser tests (Playwright). Starts its own server |
| `npm run test:install` | Install a design into a real project and check the result |
| `npm run build`        | Build for production. `npm run preview` serves the result |
| `npm run sync-catalog` | Copy shadcn's files again. See `scripts/README.md`        |

The first time you run the browser tests, install the browser with `npx playwright install chromium`. The tests use port 3100. Set `E2E_PORT` to use another one.

`npm run test:install` needs the same browser, and also the npm registry. See [install-test/README.md](install-test/README.md).

`/r/<payload>` answers with a design in the form that shadcn's CLI installs. In a project that uses shadcn: `npx shadcn@latest add "http://localhost:3000/r/<payload>"`.

The spec is in [docs/specs/v1.md](docs/specs/v1.md). The main folders in `src` each have a README that says what belongs there.
