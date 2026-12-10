# Setup's project files, added on 2026-12-09

`harness/scripts/setup.test.mjs` covers what `--init` lists, writes and keeps.
These rows cover the agent's run of `/factory-setup`.

| # | Input | Must produce | Result |
|---|---|---|---|
| setup-project-files-1 | Setup in an empty repository. The owner accepts three model rows and skips the rest | `.factory` holds those three rows and no row the owner did not see. The other seats stay empty | |
| setup-project-files-2 | The harness reports one provider as disabled, with models listed | No model of that provider is in the list or in a recommendation | |
| setup-project-files-3 | The owner says the project is a prototype, then in another run says nothing about the kind of work | The first run recommends `Fully automated`, the second `Ask at every stage`, each with one line of reason | |
| setup-project-files-4 | The owner answers "go with the flow" to the mode question | The file holds exactly the recommended mode's values, no mode name, and no switch the agent changed on its own | |
| setup-project-files-5 | The owner says yes to the preview | The written `.factory` is the text that was shown. A change asked after the yes gets a new preview first | |
| setup-project-files-6 | The owner picks `Review` and asks what to set in the harness | The agent shows the session settings for that mode and changes none | |
| setup-project-files-7 | A project whose `package.json` has one test script, `test`, with no placeholder. The owner asks for the draft profile | The draft fills `One test file` with `npm run test -- <file>` and `Full suite` with `npm run test`, each marked "Confirm it". A project with `test` and `test:e2e`, or npm's placeholder test script, leaves both lines open | |
