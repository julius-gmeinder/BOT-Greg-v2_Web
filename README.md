# BOT-Greg-v2_Web

Web frontend to configure Greg, a discord bot for cs2 match alerts. SvelteKit 3, svelte 5, typescript.

## architecture

- browser -> web -> api (settings, rules, database) <- bot
- web + bot -> discord. the api never talks to discord, web never talks to the bot
- all calls happen on the server, tokens never reach the browser

## requirements

- node 24 (or docker)
- discord application with bot
- running [BOT-Greg-v2_API](https://github.com/julius-gmeinder/BOT-Greg-v2_API) with `POST api/Guilds/known` (deploy the api first)

## env variables

copy `.env.example` to `.env`. a missing or invalid variable stops the start, the build works without them.

| name                    | value                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `DISCORD_CLIENT_ID`     | client id of the discord application                                                          |
| `DISCORD_CLIENT_SECRET` | client secret of the discord application                                                      |
| `DISCORD_TOKEN`         | bot token, to read channels + roles and to create / delete roles                              |
| `API_BASE`              | url of the api, e.g. `http://localhost:5294/`                                                 |
| `SESSION_SECRET`        | 32 random bytes in base64: `node -e "console.log(crypto.randomBytes(32).toString('base64'))"` |
| `ORIGIN`                | public url of the web, e.g. `http://localhost:5173`                                           |

optional: `PORT` (default 3000), `LOG_COLORS` (`true` / `false`).

discord developer portal, redirect url: `<ORIGIN>/login/callback`

## commands

- `npm ci`: install
- `npm run dev`: dev server, port 5173
- `npm run test`: vitest
- `npm run check`: svelte-check + eslint + prettier
- `npm run format`: prettier
- `npm run build`: production build into `build/`

## docker

```sh
docker build -t bot-greg-web .
docker run -d --name bot-greg-web -p 3000:3000 --env-file .env bot-greg-web
```

- set `ORIGIN` to the url the browser uses
- inside the container `localhost` is the container itself: point `API_BASE` to the api host, e.g. `http://host.docker.internal:5294/`
- no quotes around values in the env file, docker keeps them
