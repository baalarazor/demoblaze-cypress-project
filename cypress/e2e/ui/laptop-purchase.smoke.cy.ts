import { observeApi } from '../../support/api/intercepts';
import { API_ROUTES } from '../../support/api/routes';
import { CartComponent } from '../../support/components/cart.component';
import { CatalogComponent } from '../../support/components/catalog.component';
import { CheckoutModal } from '../../support/components/checkout.modal';
import { HeaderComponent } from '../../support/components/header.component';
import { LoginModal } from '../../support/components/login.modal';
import { ProductComponent } from '../../support/components/product.component';
import { SignUpModal } from '../../support/components/sign-up.modal';
import { createTestUser, encodeDemoBlazePassword } from '../../support/data/credentials';
import { createOrderData } from '../../support/data/order-data';
import {
  authTokenResponseSchema,
  cartResponseSchema,
} from '../../support/schemas/demoblaze.schemas';

describe('Laptop purchase smoke test', () => {
  const header = new HeaderComponent();
  const signUp = new SignUpModal();
  const login = new LoginModal();
  const catalog = new CatalogComponent();
  const product = new ProductComponent();
  const cart = new CartComponent();
  const checkout = new CheckoutModal();

  it('Verify the complete customer journey from signup to purchase', () => {
    const user = createTestUser();
    const order = createOrderData();

    const laptop = {
      name: 'Sony vaio i5',
      price: 790,
    };

    const expectedAuthPayload = {
      username: user.username,
      password: encodeDemoBlazePassword(user.password),
    };

    cy.visit('/');

    observeApi('POST', API_ROUTES.signUp, 'signUp');

    cy.window().then((window) => {
      cy.stub(window, 'alert').as('signUpAlert');
    });

    header.openSignUp();
    signUp.fill(user);
    signUp.submit();

    cy.wait('@signUp').then(({ request, response }) => {
      expect(response?.statusCode).to.equal(200);
      expect(request.body).to.deep.equal(expectedAuthPayload);
    });

    cy.get('@signUpAlert').should(
      'have.been.calledOnceWith',
      'Sign up successful.',
    );

    observeApi('POST', API_ROUTES.login, 'login');
    observeApi('POST', API_ROUTES.checkToken, 'checkToken');

    header.openLogin();
    login.fill(user);
    login.submit();

    cy.wait('@login').then(({ request, response }) => {
      expect(response?.statusCode).to.equal(200);
      expect(request.body).to.deep.equal(expectedAuthPayload);

      expect(
        authTokenResponseSchema.safeParse(response?.body).success,
      ).to.equal(true);
    });

    cy.wait('@checkToken')
      .its('response.statusCode')
      .should('equal', 200);

    header
      .loggedInUser()
      .should('be.visible')
      .and('have.text', `Welcome ${user.username}`);

    catalog.selectCategory('Laptops');

    catalog.openProduct(laptop.name);

    product
      .name()
      .should('have.text', laptop.name);

    product
      .price()
      .should('contain.text', `$${laptop.price}`);

    observeApi('POST', API_ROUTES.addToCart, 'addToCart');

    cy.window().then((window) => {
      cy.stub(window, 'alert').as('addToCartAlert');
    });

    product.addToCart();

    cy.wait('@addToCart')
      .its('response.statusCode')
      .should('equal', 200);

    cy.get('@addToCartAlert').should(
      'have.been.calledOnceWith',
      'Product added.',
    );

    observeApi('POST', API_ROUTES.viewCart, 'viewCart');

    header.goToCart();

    cy.wait('@viewCart').its('response.statusCode').should('equal', 200);

    cart
      .rowFor(laptop.name)
      .should('contain.text', laptop.price.toString());

    cart
      .total()
      .should('have.text', laptop.price.toString());

    observeApi('POST', API_ROUTES.deleteCart, 'deleteCart');

    cart.openCheckout();
    checkout.fill(order);
    checkout.submit();

    cy.wait('@deleteCart')
      .its('response.statusCode')
      .should('equal', 200);

    checkout
      .receipt()
      .should('be.visible')
      .within(() => {
        cy.get('h2').should(
          'have.text',
          'Thank you for your purchase!',
        );

        cy.get('p')
          .should('contain.text', `Amount: ${laptop.price} USD`)
          .and('contain.text', `Name: ${order.name}`)
          .and('contain.text', `Card Number: ${order.card}`);
      });

    checkout.confirmReceipt();

    checkout
      .receipt()
      .should('not.be.visible');
  });
});