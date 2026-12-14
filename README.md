# swing.sajiid.me

The browser capture is excluded. This workflow expects a complete authorized source tree in game/ with its lockfile, license, and prepared public-inputs/pack.bin and public-inputs/people/ at the repository root. Local builds also accept game/out/scans/ with prepared character models. This repository, CI logs and the release branch are public. Never commit private inputs, secrets or restricted models. Supply only packs approved for public redistribution. The build is blocked until inputs are available.

Push to master to generate audio, build and smoke-test on GitHub Actions. No local installation is required. The release branch is generated and overwritten by CI. Only connect Render after that branch exists. Create a Blueprint from master using render.yaml, verify swing.sajiid.me using the DNS target Render displays. The server has no persistent leaderboard.

For a local preview download the runtime artifact from the build run, extract it, and run `node scripts/serve.mjs --build build` inside it. Visit http://127.0.0.1:4173. Check all four characters, game controls, sound, and a complete race before publishing.
