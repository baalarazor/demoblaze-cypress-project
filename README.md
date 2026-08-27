## Quick start for a first-time user

### 1. Install Node.js

Node.js is the program that runs Cypress and the other project tools. Install the current Node.js 24
LTS release from [nodejs.org](https://nodejs.org).

Then open Terminal on macOS/Linux or PowerShell on Windows. These are text-based apps where you can
type commands. Check the installation:

```bash
node --version
npm --version
```

The first command should start with `v24`. The second command prints the installed npm version. npm
is included with Node.js.

### 2. Open the project folder in Terminal or PowerShell

Use `cd` to move into the folder that contains this README. Replace the example path with the real
location on your computer:

```bash
cd path/to/talon-project-baala
```

### 3. Install the project tools

```bash
npm ci
```

This installs the exact versions listed in `package-lock.json`. The first install can take a few
minutes because Cypress also downloads its browser test program.

### 4. Run the main customer journey

```bash
npm run test:smoke
```

Cypress runs the account, login, and laptop-purchase journey without opening a browser window. A
passing result ends with `1 passing`. A failure is shown in red with the step that did not work.

Internet access is required because these checks use the public DemoBlaze website.

## Which command should I use?

If you are unsure, start with `npm run test:smoke`. Use `npm run verify` when you want the most
complete project check.

| Command                | In plain English                                                        |
| ---------------------- | ----------------------------------------------------------------------- |
| `npm run test:smoke`   | Runs only the main account, login, and laptop-purchase journey.         |
| `npm run cy:open`      | Opens Cypress so you can choose a check and watch it run in a browser.  |
| `npm run test:ui`      | Runs every check that uses the visible website.                         |
| `npm run test:api`     | Checks the services behind the website, including safe error cases.     |
| `npm run test:e2e`     | Runs every Cypress browser and service check.                           |
| `npm run verify`       | Runs formatting, code-quality, build, and every Cypress check.          |
| `npm run format:check` | Checks that project files follow the agreed layout and spacing.         |
| `npm run lint`         | Looks for likely mistakes and unreliable Cypress patterns.              |
| `npm run build`        | Confirms that the TypeScript code is valid and all pieces fit together. |

When a browser check fails, Cypress normally saves a picture in `cypress/screenshots/`. Video
recording is off to keep generated files small.

### Want to watch a test run?

1. Run `npm run cy:open`.
2. Choose E2E Testing.
3. Choose an available browser and select Start E2E Testing.
4. Select a test file. Choose `laptop-purchase.smoke.cy.ts` to watch the main purchase journey.

Keep the Cypress window open while you try other test files. Close the window when you are done.

## Architecture

![alt text](<architecture.jpeg>)
