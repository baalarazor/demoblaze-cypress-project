import { AuthApi } from '../../support/api/auth.api';
import { CartApi } from '../../support/api/cart.api';
import { CypressHttpClient } from '../../support/api/http-client';
import { CartComponent } from '../../support/components/cart.component';
import { CheckoutModal } from '../../support/components/checkout.modal';
import { createTestUser } from '../../support/data/credentials';
import { createOrderData } from '../../support/data/order-data';
import { cartResponseSchema, extractAuthToken } from '../../support/schemas/demoblaze.schemas';

describe('Checkout form validation', () => {
  const http = new CypressHttpClient();

  const auth = new AuthApi(http);
  const cartApi = new CartApi(http);

  const cart = new CartComponent();
  const checkout = new CheckoutModal();

  let user: ReturnType<typeof createTestUser>;
  let token: string;

  beforeEach(() => {
    user = createTestUser();

    const cartItemId = crypto.randomUUID();

    // Create user
    auth.signUp(user).its('status').should('equal', 200);

    // Login
    auth.login(user).then((loginResponse) => {
      token = extractAuthToken(loginResponse.body);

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
      cart.rowFor('Sony vaio i5').should('be.visible');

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

  it('Verify checkout shows an error when the name and card number are not provided', () => {
    checkout.fill(
      createOrderData({
        name: '',
        card: '',
      }),
    );

    checkout.submit();

    cy.get('@checkoutValidationAlert').should(
      'have.been.calledWith',
      'Please fill out Name and Creditcard.',
    );
    checkout.root().should('be.visible');
  });

  it('Verify a failed checkout preserves the cart', () => {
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

    // Checkout should remain open
    checkout.root().should('be.visible');

    // Close the validation modal and verify the UI cart is unchanged
    checkout.close();
    cart.rowFor('Sony vaio i5').should('be.visible');
    cart.total().should('have.text', '790');

    // Verify the failed UI action did not remove the server-side cart item
    cartApi.viewCart(token).then((response) => {
      expect(response.status).to.equal(200);
      expect(cartResponseSchema.parse(response.body).Items).to.have.length(1);
    });
  });
});
