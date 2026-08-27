export class ProductComponent {
  name() {
    return cy.get('h2.name');
  }

  price() {
    return cy.get('h3.price-container');
  }

  addToCart() {
    cy.contains('a.btn-success', /^Add to cart$/)
      .should('be.visible')
      .click();
  }
}
