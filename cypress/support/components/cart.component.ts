export class CartComponent {
  rows() {
    return cy.get('#tbodyid').find<HTMLTableRowElement>('tr');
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

  remove(productName: string) {
    this.rowFor(productName)
      .contains('a', /^Delete$/)
      .click();
  }

  prices() {
    return this.rows().then(($rows) =>
      [...$rows].map((row) => Number(row.cells[2]?.textContent?.trim())),
    );
  }
}
