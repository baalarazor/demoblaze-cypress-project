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
Which command should I use?

If you are unsure, start with npm run test:smoke. Use npm run verify when you want to run the complete quality check.

| Command                | In plain English                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| `npm run test:smoke`   | Runs the main smoke tests covering signup, login, and the complete laptop purchase journey. |
| `npm run cy:open`      | Opens Cypress so you can select a test and watch it run in the browser.                     |
| `npm run test:ui`      | Runs all UI tests that interact with the website.                                           |
| `npm run test:api`     | Runs all API tests for signup, login, authentication, and error scenarios.                  |
| `npm run test:e2e`     | Runs all Cypress tests, including both UI and API tests.                                    |
| `npm run verify`       | Runs formatting, linting, build checks, and all Cypress tests.                              |
| `npm run format:check` | Checks that the project files follow the required Prettier formatting.                      |
| `npm run lint`         | Checks the code for potential mistakes and Cypress/TypeScript issues.                       |
| `npm run build`        | Checks that the TypeScript project compiles successfully.                                   |

You can run an individual Cypress test file when developing or debugging.

### API tests

### Login API:

```bash
npx cypress run --spec "cypress/e2e/api/login.api.cy.ts"
```

### Signup API:

```bash
npx cypress run --spec "cypress/e2e/api/signup.api.cy.ts"
UI tests
```

### Checkout negative test:

```bash
npx cypress run --spec "cypress/e2e/ui/checkout-negative.cy.ts"
```

### Laptop purchase smoke test:

```bash
npx cypress run --spec "cypress/e2e/ui/laptop-purchase.smoke.cy.ts"
```

### Run a single UI test with Chrome

### Checkout negative test:

```bash
npx cypress run --spec "cypress/e2e/ui/checkout-negative.cy.ts" --headed --browser chrome
```

### Architecture

![alt text](architecture.jpeg)
