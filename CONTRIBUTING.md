# Contributing

Thanks for helping make AI assistants better at India.

1. Fork and clone the repo, then `npm install`.
2. Add your tool in `src/server.ts`; put pure logic in its own file under `src/` so it can be unit-tested.
3. Add tests in `test/`. Offline logic needs full coverage; tests that call real APIs must use `it.runIf(live)`.
4. Run `npm test && npm run build` before opening a PR.

Guidelines:

- **Offline first.** Prefer bundled data or pure validation over network calls. No tool may require an API key.
- **Cite sources** for any bundled dataset (holidays, codes) in a comment at the top of the file.
- **Be honest in descriptions.** If a tool checks format only, say so in its description, since the AI reads it.
- **Privacy.** Never log or send identifiers (PAN, GSTIN, Aadhaar) to third parties.

For holiday updates, link the official DoPT notification in the PR.
