import { AuthApi } from '../../support/api/auth.api';
import { CartApi } from '../../support/api/cart.api';
import { CypressHttpClient } from '../../support/api/http-client';
import { observeApi } from '../../support/api/intercepts';
import { API_ROUTES } from '../../support/api/routes';
import { CartComponent } from '../../support/components/cart.component';
import { CheckoutModal } from '../../support/components/checkout.modal';
import { createTestUser } from '../../support/data/credentials';
import { createOrderData } from '../../support/data/order-data';
import { products, totalPrice, type ProductData } from '../../support/data/products';
import { extractAuthToken } from '../../support/schemas/demoblaze.schemas';

describe('Checkout regression tests', () => {
  const http = new CypressHttpClient();
  const auth = new AuthApi(http);
  const cartApi = new CartApi(http);
  const cart = new CartComponent();
  const checkout = new CheckoutModal();

  const openCartWith = (items: readonly ProductData[]) => {
    const user = createTestUser();

    return auth
      .signUp(user)
      .its('status')
      .should('equal', 200)
      .then(() => auth.login(user))
      .then((loginResponse) => {
        const token = extractAuthToken(loginResponse.body);

        cy.visit('/');
        cy.setCookie('tokenp_', token);

        items.forEach((item) => {
          cartApi
            .addItem({
              cartItemId: crypto.randomUUID(),
              cookie: token,
              productId: item.id,
            })
            .its('status')
            .should('equal', 200);
        });

        cy.visit('/cart.html');
        cart.rows().should('have.length', items.length);
        cart.total().should('have.text', totalPrice(items).toString());
      });
  };

  const verifySuccessfulCheckout = (items: readonly ProductData[]) => {
    const order = createOrderData();
    const expectedTotal = totalPrice(items);

    openCartWith(items);
    observeApi('POST', API_ROUTES.deleteCart, 'deleteCart');

    cart.openCheckout();
    checkout.fill(order);
    checkout.submit();

    cy.wait('@deleteCart').its('response.statusCode').should('equal', 200);

    checkout
      .receipt()
      .should('be.visible')
      .within(() => {
        cy.get('h2').should('have.text', 'Thank you for your purchase!');
        cy.get('p')
          .should('contain.text', `Amount: ${expectedTotal} USD`)
          .and('contain.text', `Name: ${order.name}`)
          .and('contain.text', `Card Number: ${order.card}`);
      });

    checkout.confirmReceipt();
    cy.get('body').find('.sweet-alert:visible').should('not.exist');
  };

  it('Verify checkout with 1 item', () => {
    verifySuccessfulCheckout(products.slice(0, 1));
  });

  it('Verify checkout with 2 items', () => {
    verifySuccessfulCheckout(products.slice(0, 2));
  });

  it('Verify checkout with multiple items', () => {
    verifySuccessfulCheckout(products.slice(0, 5));
  });

  it('Verify checkout with 10 or more items', () => {
    verifySuccessfulCheckout(products.slice(0, 11));
  });

  it('Verify the receipt amount matches the cart total', () => {
    const items = products.slice(2, 7);
    const order = createOrderData();
    let displayedCartTotal = 0;

    openCartWith(items);

    cart
      .total()
      .invoke('text')
      .then((total) => {
        displayedCartTotal = Number(total.trim());
      });

    observeApi('POST', API_ROUTES.deleteCart, 'deleteCart');
    cart.openCheckout();
    checkout.fill(order);
    checkout.submit();

    cy.wait('@deleteCart').its('response.statusCode').should('equal', 200);

    checkout
      .receipt()
      .should('be.visible')
      .find('p')
      .invoke('text')
      .then((receiptText) => {
        const receiptAmount = Number(receiptText.match(/Amount: (\d+) USD/)?.[1]);

        expect(displayedCartTotal).to.equal(totalPrice(items));
        expect(receiptAmount).to.equal(displayedCartTotal);
      });
  });
});
