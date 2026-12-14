# swing.sajiid.me

The browser capture is excluded. This workflow expects a complete authorized source tree in game/ with its lockfile, license, and either prepared out/pack.bin and out/people/ or prepared out/scans/ including the character models. Check that required files are tracked despite upstream ignore rules. Keep private inputs and secrets out of the release. Only commit assets permitted for private CI.

Push to master to generate audio, build and smoke-test on GitHub Actions. No local installation is required. The release branch is generated and overwritten by CI. Only connect Render after that branch exists. Create a Blueprint from master using render.yaml, authorize the private repository and verify swing.sajiid.me using the DNS target Render displays. The server has no persistent leaderboard.

For a local preview download the runtime artifact from the build run, extract it, and run `node scripts/serve.mjs --build build` inside it. Visit http://127.0.0.1:4173. Check all four characters, game controls, sound, and a complete race before publishing.
