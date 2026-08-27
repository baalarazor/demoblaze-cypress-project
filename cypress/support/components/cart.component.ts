export class CartComponent {
  rows() {
    return cy.get('#tbodyid tr');
  }

  rowFor(productName: string) {
    return cy.contains<HTMLTableRowElement>('#tbodyid tr', productName);
  }

  total() {
    return cy.get('#totalp');
  }

  placeOrderButton() {
    return cy.get('button[data-target="#orderModal"]');
  }

  openCheckout() {
    this.placeOrderButton().should('be.visible').click();
  }
}
