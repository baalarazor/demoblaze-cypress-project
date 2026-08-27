# DemoBlaze Cypress Test Suite

This project contains API and browser-based Cypress tests for DemoBlaze authentication, cart, and checkout behavior.

## What is essential to test, and why?

The suite prioritizes the parts of the purchase journey where a failure would prevent a customer from buying a product or could show an incorrect charge.

| Area                | Essential coverage                                                                           | Why it matters                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Authentication      | Signup, successful login, wrong username, wrong password, and both fields wrong              | Customers must be able to create and access an account, while invalid credentials must never create an authenticated session. |
| Cart                | Empty, 1, 2, 3+, and 10+ item carts; duplicate products; removal; totals; customer isolation | Cart boundaries, repeated products, destructive actions, and ownership directly affect what each customer sees and pays.      |
| Checkout            | 1, 2, multiple, and 10+ item orders; receipt amount                                          | The purchase flow must work for both common and larger orders, and the receipt must agree with the cart total.                |
| Checkout validation | Missing name, missing card, both missing, and cart preservation after failure                | Required payment details must be rejected safely. A validation failure must not lose or alter the customer's cart.            |
| End-to-end journey  | Signup through laptop purchase                                                               | One smoke path proves that the major services and UI screens work together, rather than only in isolation.                    |

## Test suites

| File                                         | Coverage                                                                                                             |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `cypress/e2e/ui/auth.smoke.cy.ts`            | Signup, login, wrong username, wrong password, and wrong username plus password                                      |
| `cypress/e2e/ui/cart.regression.cy.ts`       | 12 tests covering empty through 10+ item carts, duplicates, removal, totals, checkout access, and customer isolation |
| `cypress/e2e/ui/checkout.regression.cy.ts`   | 1, 2, multiple, and 10+ item checkout, including receipt amount validation                                           |
| `cypress/e2e/ui/checkout-negative.cy.ts`     | Missing required data and preservation of UI and server-side cart state after failure                                |
| `cypress/e2e/ui/laptop-purchase.smoke.cy.ts` | Complete signup-to-purchase customer journey                                                                         |
| `cypress/e2e/api/login.api.cy.ts`            | Signup and authentication API behavior, including token validation                                                   |

## How the tests were designed, and why

- Each test creates a unique account. Tests do not depend on execution order or data left by another test, so they remain safe to run alone or in parallel.
- Cart-focused tests seed their preconditions through the API and validate behavior through the browser. This keeps setup fast while still testing the page the customer uses.
- Authentication tests exercise the UI and observe the related API request. This verifies both the visible outcome and important request/response behavior without duplicating the API-only suite.
- Page objects contain selectors and common interactions. Specs describe behavior, while selector changes remain localized to reusable components.
- The quantity cases deliberately cover 1, 2, 3+, and 10+ items. These represent a minimum, a small aggregation, a collection beyond a pair, and a larger-cart boundary.
- Empty-cart checks verify that the cart renders safely, the checkout modal can be opened through Place Order, and deleting an already-empty cart remains an idempotent API operation.
- Duplicate-product coverage verifies DemoBlaze's row-based quantity behavior and confirms that every repeated product contributes to the total.
- Large-cart removal checks that deleting one product from a 10+ item cart removes only the selected row and recalculates the total correctly.
- Customer-isolation coverage switches between two authenticated users and verifies that neither customer can see the other customer's products.
- Expected totals are calculated from independent product test data. The price-calculation test also sums prices rendered in the cart and compares that result with the displayed total.
- Receipt validation compares the receipt amount with the cart total captured before purchase. It does not rely only on checking that a success dialog appeared.
- Negative checkout tests verify the alert and modal behavior. The preservation test then checks the cart through both the UI and API to confirm that failed validation caused no data loss.
- Password values are hidden from Cypress command logging, following the existing project convention.

## Project structure

```text
cypress/
  e2e/
    api/                 API specifications
    ui/                  Browser-based specifications
  support/
    api/                 HTTP clients, routes, and intercept helpers
    components/          Reusable page and modal objects
    data/                Users, orders, and product test data
    schemas/             Zod response validation
```


```mermaid
flowchart TB
    Tests["Cypress Tests"]
    Data["Test-data helpers"]
    Schemas["Response schemas<br/>Check API responses"]
    Observers["API observers"]
    ApiHelpers["Service helpers<br"]

    subgraph ComponentModel["Page Component Object Model"]
        ComponentLayer["Component objects"]
        Header["HeaderComponent"]
        Catalog["CatalogComponent"]
        Product["ProductComponent"]
        Cart["CartComponent"]
        SignUp["SignUpModal"]
        Login["LoginModal"]
        Checkout["CheckoutModal"]
        Modal["ModalComponent<br/>Shared modal behaviour"]

        ComponentLayer --> Header
        ComponentLayer --> Catalog
        ComponentLayer --> Product
        ComponentLayer --> Cart
        ComponentLayer --> SignUp
        ComponentLayer --> Login
        ComponentLayer --> Checkout
        SignUp -->|uses| Modal
        Login -->|uses| Modal
        Checkout -->|uses| Modal
    end

    Website["DemoBlaze website"]
    Api["DemoBlaze API"]

    Data -->|uses| Tests
    Tests -->|uses| ComponentLayer
    Tests -->|uses| ApiHelpers
    Tests -->|waits for requests| Observers
    ApiHelpers --> Api
    ComponentLayer -->|clicks and types| Website
    Website -->|calls| Api
    Observers -.->|watches| Api
    Api -->|returns data| Schemas
```

## Setup

Install Node.js 24 or later, then install the locked dependencies:

```bash
node --version
npm ci
```

Internet access is required because the tests use the public DemoBlaze website and API.



## Running the tests

| Command                | Purpose                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `npm run test:smoke`   | Runs both UI smoke specifications: authentication and the complete laptop purchase journey |
| `npm run test:ui`      | Runs all browser-based tests                                                               |
| `npm run test:api`     | Runs all API tests                                                                         |
| `npm run test:e2e`     | Runs the complete API and UI suite                                                         |
| `npm run cy:open`      | Opens the interactive Cypress runner                                                       |
| `npm run format:check` | Checks Prettier formatting                                                                 |
| `npm run lint`         | Runs ESLint                                                                                |
| `npm run build`        | Runs the TypeScript compiler check                                                         |
| `npm run verify`       | Runs formatting, linting, TypeScript, and all Cypress tests                                |

Run one suite during development:

```bash
npx cypress run --spec "cypress/e2e/ui/auth.smoke.cy.ts"
npx cypress run --spec "cypress/e2e/ui/cart.regression.cy.ts"
npx cypress run --spec "cypress/e2e/ui/checkout.regression.cy.ts"
npx cypress run --spec "cypress/e2e/ui/checkout-negative.cy.ts"
```

To watch a suite run in Chrome:

```bash
npx cypress run --spec "cypress/e2e/ui/cart.regression.cy.ts" --headed --browser chrome
```
