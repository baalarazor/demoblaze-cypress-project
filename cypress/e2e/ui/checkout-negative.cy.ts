import { AuthApi } from '../../support/api/auth.api';
import { CartApi } from '../../support/api/cart.api';
import { CypressHttpClient } from '../../support/api/http-client';
import { CartComponent } from '../../support/components/cart.component';
import { CheckoutModal } from '../../support/components/checkout.modal';
import { createTestUser } from '../../support/data/credentials';
import { createOrderData } from '../../support/data/order-data';
import { extractAuthToken } from '../../support/schemas/demoblaze.schemas';

describe('Checkout form validation', () => {
  const http = new CypressHttpClient();

  const auth = new AuthApi(http);
  const cartApi = new CartApi(http);

  const cart = new CartComponent();
  const checkout = new CheckoutModal();

  let user: ReturnType<typeof createTestUser>;

  beforeEach(() => {
    user = createTestUser();

    const cartItemId = crypto.randomUUID();

    // Create user
    auth
      .signUp(user)
      .its('status')
      .should('equal', 200);

    // Login
    auth.login(user).then((loginResponse) => {
      const token = extractAuthToken(loginResponse.body);

      // Open application
      cy.visit('/');

      // Set authentication cookie
      cy.setCookie('tokenp_', token);

      // Add Sony Vaio to cart
      cartApi
        .addItem({
          cartItemId,
          cookie: token,
          productId: 8,
        })
        .its('status')
        .should('equal', 200);

      // Open cart
      cy.visit('/cart.html');

      // Verify product is in cart
      cart
        .rowFor('Sony vaio i5')
        .should('be.visible');

      // Capture browser alert
      cy.window().then((window) => {
        cy.stub(window, 'alert').as('checkoutValidationAlert');
      });

      // Open checkout
      cart.openCheckout();
    });
  });

  it('Verify checkout shows an error when the name is not provided', () => {
    checkout.fill(
      createOrderData({
        name: '',
      }),
    );

    checkout.submit();

    cy.get('@checkoutValidationAlert').should(
      'have.been.calledWith',
      'Please fill out Name and Creditcard.',
    );
  });

  it('Verify checkout shows an error when the card number is not provided', () => {
    checkout.fill(
      createOrderData({
        card: '',
      }),
    );

    checkout.submit();

    cy.get('@checkoutValidationAlert').should(
      'have.been.calledWith',
      'Please fill out Name and Creditcard.',
    );
  });

  it('Verify invalid checkout details do not remove the product or change the cart total', () => {
    checkout.fill(
      createOrderData({
        name: '',
      }),
    );

    checkout.submit();

    cy.get('@checkoutValidationAlert').should(
      'have.been.calledWith',
      'Please fill out Name and Creditcard.',
    );

    // Checkout should remain open
    checkout
      .root()
      .should('be.visible');

    // Product should remain in cart
    cart
      .rowFor('Sony vaio i5')
      .should('be.visible');

    // Cart total should remain unchanged
    cart
      .total()
      .should('have.text', '790');
  });
});