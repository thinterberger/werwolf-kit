# Werwolf Kit

Deal secret Werewolf roles on one phone, then put it away and play face to face.
Only the game master keeps the phone, with an overview of who is who.

- **One phone:** it goes round the table, and everyone holds to see their role.
- **Suggested sets:** Beginner, Classic and Chaos adapt to the number of players. Adjust them as you like.
- **12 built-in roles**, plus your own roles and teams.
- **Overview for the game master:** roles, teams, who is alive, notes and the night order.
- **German and English**, light and dark.
- **Works offline** after the first visit. No accounts, no server, no tracking: everything stays on the phone.

It works best with 6 to 18 players and a game master who doesn't play.
The app doesn't enforce rules or pick a winner. That is up to the game master.
New to the job? The overview has a short page on how a round works.

## Development

You need [Bun](https://bun.sh). Its built-in tools check the code, with strict rules set in
`tsconfig.json` and `bunfig.toml`. The linter needs Bun 1.5 or newer, everything else also runs on 1.4.5.

```sh
bun install
bun run dev      # start locally
bun run verify   # check types, formatting and lint rules
bun fmt          # format the code
bun run test     # test the rules
bun run build    # build into dist/
bun run e2e      # play through the build in Chrome or Chromium
```

`dist/` is a static website that runs from any folder on any web host.

| Where              | What                                                   |
| ------------------ | ------------------------------------------------------ |
| `src/lib/roles.ts` | Built-in roles and teams, with texts in both languages |
| `src/lib/rules.ts` | Sets, dealing, counting and night order                |
| `src/lib/i18n.ts`  | All interface texts                                    |
| `src/lib/store.ts` | App state, saved in the browser                        |
| `src/screens/`     | The screens, one file each                             |

## Publishing

Every push to `main` tests the app and publishes it to GitHub Pages.
Turn this on once under **Settings → Pages → Source: GitHub Actions**.

## License

[MIT](LICENSE)
