# Local review and release guide

## Review now

Use Node 24 (tested with 24.18.0), npm and PowerShell. From the local portfolio-redesign checkout run:

```powershell
Set-Location -LiteralPath 'C:\path\to\Portfolio'
npm.cmd run dev -- --host 127.0.0.1 --port 4321
```

Open [the local site](http://127.0.0.1:4321/Portfolio/). Stop with Ctrl+C. Dependencies were installed locally. On a fresh checkout run npm.cmd ci first. Use the URL printed by Astro if a port is occupied. Opening legacy/index.html shows the previous version.

## Clean production check

```powershell
npm.cmd ci
npm.cmd run check
npm.cmd run lint
npm.cmd run build
npm.cmd test
npm.cmd run preview -- --host 127.0.0.1 --port 4321
```

Playwright uses installed desktop Chrome and a local preview on port 4381. Stop unrelated preview servers on that port before testing. Review /Portfolio/projects/uwearnova/ by refreshing it, filter the directory, inspect keyboard focus, change themes, test narrow screens and compare the downloaded PDF to the approved résumé.

Update content in src/data.ts and navigation in src/nav.ts. Keep astro.config.mjs and the navigation base consistent. Regenerate static output after edits. Test reports and generated dist files must stay out of source control.

## Only after explicit release approval

The existing GitHub Pages setting serves the main branch root. Do not merge the source directly into a branch-root publication. Review the local changes, exclude private material and agree on the release commit first.

1. Preserve a reference to the last published commit and record the current Pages setting.
2. Prepare a reviewed GitHub Pages workflow using a supported Node 24 runner, npm ci, type checking, lint and build. Use Pages artifact upload and deploy actions with deployment permission restricted to the approved environment. Upload only dist/. No workflow is enabled by this redesign.
3. After authorization, switch Pages to GitHub Actions and release the approved artifact under the existing project URL. Never upload the repository root, legacy/, source reports, tests, verification files or node_modules.
4. Check /Portfolio/, the project routes, /Portfolio/projects.html compatibility redirect, CV, sitemap and absolute social card on the deployed domain. The project-level robots file cannot replace the host-root policy.
5. Roll back by redeploying the prior known-good artifact or restoring the recorded original branch and Pages source. Keep the previous production version available until smoke tests pass.
