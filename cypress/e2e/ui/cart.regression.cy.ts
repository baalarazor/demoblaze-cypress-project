import { AuthApi } from '../../support/api/auth.api';
import { CartApi } from '../../support/api/cart.api';
import { CypressHttpClient } from '../../support/api/http-client';
import { observeApi } from '../../support/api/intercepts';
import { API_ROUTES } from '../../support/api/routes';
import { CartComponent } from '../../support/components/cart.component';
import { CheckoutModal } from '../../support/components/checkout.modal';
import { createTestUser } from '../../support/data/credentials';
import { products, totalPrice, type ProductData } from '../../support/data/products';
import { cartResponseSchema, extractAuthToken } from '../../support/schemas/demoblaze.schemas';

describe('Cart regression tests', () => {
  const http = new CypressHttpClient();
  const auth = new AuthApi(http);
  const cartApi = new CartApi(http);
  const cart = new CartComponent();
  const checkout = new CheckoutModal();

  const createAuthenticatedUser = () => {
    const user = createTestUser();

    return auth
      .signUp(user)
      .its('status')
      .should('equal', 200)
      .then(() => auth.login(user))
      .then((loginResponse) => {
        expect(loginResponse.status).to.equal(200);
        return extractAuthToken(loginResponse.body);
      });
  };

  const addItems = (token: string, items: readonly ProductData[]) => {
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
  };

  const openCartWith = (items: readonly ProductData[]) => {
    return createAuthenticatedUser().then((token) => {
      cy.visit('/');
      cy.setCookie('tokenp_', token);

      addItems(token, items);
      cy.visit('/cart.html');
    });
  };

  const verifyCart = (items: readonly ProductData[]) => {
    cart.rows().should('have.length', items.length);

    items.forEach((item) => {
      cart.rowFor(item.name).should('contain.text', item.price.toString());
    });

    cart.total().should('have.text', totalPrice(items).toString());
  };

  it('Verify a cart with 1 item', () => {
    const items = products.slice(0, 1);

    openCartWith(items);
    verifyCart(items);
  });

  it('Verify a cart with 2 items', () => {
    const items = products.slice(0, 2);

    openCartWith(items);
    verifyCart(items);
  });

  it('Verify a cart with 3 or more items', () => {
    const items = products.slice(0, 4);

    openCartWith(items);
    verifyCart(items);
  });

  it('Verify a cart with 10 or more items', () => {
    const items = products.slice(0, 11);

    openCartWith(items);
    verifyCart(items);
  });

  it('Verify an empty cart can be viewed', () => {
    openCartWith([]);

    cart.rows().should('have.length', 0);
    cart.total().should('have.text', '');
  });

  it('Verify an already-empty cart can be deleted without an error', () => {
    createAuthenticatedUser().then((token) => {
      cartApi.viewCart(token).then((response) => {
        expect(response.status).to.equal(200);
        expect(cartResponseSchema.parse(response.body).Items).to.have.length(0);
      });

      cartApi.deleteCart(token).its('status').should('equal', 200);

      cartApi.viewCart(token).then((response) => {
        expect(response.status).to.equal(200);
        expect(cartResponseSchema.parse(response.body).Items).to.have.length(0);
      });
    });
  });

  it('Verify adding the same product multiple times updates the rows and total', () => {
    const product = products[0];

    expect(product).not.to.equal(undefined);

    const duplicateItems = [product!, product!, product!];

    openCartWith(duplicateItems);

    cart.rows().should('have.length', duplicateItems.length);
    cart.rows().then(($rows) => {
      const matchingRows = [...$rows].filter((row) => row.textContent?.includes(product!.name));

      expect(matchingRows).to.have.length(duplicateItems.length);
    });
    cart.total().should('have.text', (product!.price * duplicateItems.length).toString());
  });

  it('Verify removing an item from a 10 or more item cart updates the cart', () => {
    const items = products.slice(0, 11);
    const itemToRemove = items[5];

    expect(itemToRemove).not.to.equal(undefined);

    openCartWith(items);
    cart.rows().should('have.length', items.length);
    observeApi('POST', API_ROUTES.deleteItem, 'deleteItemFromLargeCart');

    cart.remove(itemToRemove!.name);

    cy.wait('@deleteItemFromLargeCart').its('response.statusCode').should('equal', 200);
    cart.rowFor(itemToRemove!.name).should('not.exist');
    cart.rows().should('have.length', items.length - 1);
    cart.total().should('have.text', (totalPrice(items) - itemToRemove!.price).toString());
  });

  it('Verify Place Order opens checkout for an empty cart', () => {
    openCartWith([]);

    cart.rows().should('have.length', 0);
    cart.placeOrderButton().should('be.visible').and('not.be.disabled');
    cart.openCheckout();
    checkout.root().should('be.visible');
  });

  it("Verify customers cannot see each other's carts", () => {
    const firstCustomerItem = products[0];
    const secondCustomerItem = products[1];
    let firstCustomerToken = '';
    let secondCustomerToken = '';

    expect(firstCustomerItem).not.to.equal(undefined);
    expect(secondCustomerItem).not.to.equal(undefined);

    createAuthenticatedUser().then((token) => {
      firstCustomerToken = token;
      addItems(token, [firstCustomerItem!]);
    });

    createAuthenticatedUser().then((token) => {
      secondCustomerToken = token;
      addItems(token, [secondCustomerItem!]);
    });

    cy.then(() => {
      cy.visit('/');
      cy.setCookie('tokenp_', firstCustomerToken);
      cy.visit('/cart.html');

      cart.rows().should('have.length', 1);
      cart.rowFor(firstCustomerItem!.name).should('be.visible');
      cart.rowFor(secondCustomerItem!.name).should('not.exist');

      cy.setCookie('tokenp_', secondCustomerToken);
      cy.reload();

      cart.rows().should('have.length', 1);
      cart.rowFor(secondCustomerItem!.name).should('be.visible');
      cart.rowFor(firstCustomerItem!.name).should('not.exist');
    });
  });

  it('Verify a customer can remove an item', () => {
    const items = products.slice(0, 2);
    const itemToRemove = items[0];
    const remainingItem = items[1];

    expect(itemToRemove).not.to.equal(undefined);
    expect(remainingItem).not.to.equal(undefined);

    openCartWith(items);
    observeApi('POST', API_ROUTES.deleteItem, 'deleteItem');

    cart.remove(itemToRemove!.name);

    cy.wait('@deleteItem').its('response.statusCode').should('equal', 200);
    cart.rowFor(itemToRemove!.name).should('not.exist');
    cart.rows().should('have.length', 1);
    cart.total().should('have.text', remainingItem!.price.toString());
  });

  it('Verify the cart total equals the sum of item prices', () => {
    const items = products.slice(0, 5);

    openCartWith(items);
    cart.rows().should('have.length', items.length);

    cart.prices().then((displayedPrices) => {
      const calculatedTotal = displayedPrices.reduce((total, price) => total + price, 0);

      expect(displayedPrices).to.have.members(items.map((item) => item.price));
      expect(calculatedTotal).to.equal(totalPrice(items));
      cart.total().should('have.text', calculatedTotal.toString());
    });
  });
});
