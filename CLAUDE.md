# BOT-Greg-v2_Web

Web frontend to configure Greg, a discord bot for cs2 match alerts. SvelteKit 3, svelte 5, typescript, plain css, Bits UI.

```
browser ── web ──► api (config, rules, database) ◄── bot
            └────► discord ◄──────────────────────────┘
```

- the api stores all settings and never talks to discord. web talks to both, never to the bot
- all calls happen on the server, never in the browser
- sibling repos: `../BOT-Greg-v2_API` (`CHANGES.md` describes the endpoints), `../BOT-Greg-v2` (same role logic)

## commands

- `npm run dev`, `npm run build`, `npm run test`, `npm run format`
- `npm run check`: svelte-check + eslint + prettier
- done = check, test and build pass

## code

- file names kebab-case. in code `roleLinks`, `FilterCard`
- 4 spaces, double quotes, semicolons, 120 characters, no trailing commas, `x => y` without parentheses. Prettier does all of it
- always braces, also for a single statement. Empty line before `return` and around `if`, `for`, `while`, `switch` and `try`
- imports in one block: packages, svelte + `$app`, icons, `#lib`, relative. eslint fixes this and the braces, `npm run format` runs both
- plain functions, no classes, no `any`. comments explain why, not what
- imports: `#lib/server/session.ts`, always with the file extension
- svelte 5 syntax only (runes, snippets, `onclick`)
- route files stay thin: access → validate → api / discord → result
- `requireAdmin` in every config `load` and in every action, the layout does not protect actions. never trust an id from the url or a form
- components only display data. exception: team + event search
- validators check the input. "does this channel belong to the server" is checked next to the discord calls
- everything that needs discord + api together is in `lib/server/role-management.ts`, the order of the calls matters
- tokens never in logs or in data sent to the browser
- `logger` also sends every log to the api (table `Logs`), `{ toDatabase: false }` only writes to the console. Add `guildId` and `category` if a log is about a server
- every action calls `logChange` after it saved something, like the bot logs its commands
- the lines of the logger are built in `log-format.ts`, the `vite.config.ts` uses it for the requests of the dev server
- `sendToApi` sends the logged in user with every change, the api saves them in the audit log of the server
- event tier `0` is Major: compare with `null`, never `if (eventTier)`
- role ids are only sent to `POST api/Settings` if that request turns the role management on
- env variables are declared in `src/env.ts`, a missing one stops the start (but not the build)

## css

- styles in the `<style>` block of the component / page
- `styles/vars.css` has everything shared: 1. raw values (palette, spacing, sizes) 2. meanings (surface, accent, hover) with `light-dark()`
- vars of a single component are declared in its `<style>` block, built from the shared ones, e. g. `--select-trigger-bg-hover`
- no fixed values in the rules, always a var
- icons: Phosphor Bold, `import Bell from "~icons/ph/bell-bold"` (`unplugin-icons`), only the used ones end up in the build
- `styles/popup.css`: look of everything that opens (`popup`, `popup-item`), the components only add what is different
- `components/`: `ui` (generic), `discord` (mentions, server icon), `layout` (header, sidebar, island), `landing` (start page), `config` (config pages)
- Bits UI is only imported in `components/ui`, every component is wrapped once

## tests

- vitest, only where bugs hurt: validators, session, access, permissions, role logic + rollback
- next to the file: `session.ts` → `session.test.ts`
