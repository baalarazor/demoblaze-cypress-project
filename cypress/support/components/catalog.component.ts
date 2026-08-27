export class CatalogComponent {
  selectCategory(label: 'Laptops' | 'Monitors' | 'Phones') {
    cy.contains('a.list-group-item', label).should('be.visible').click();
  }

  productLink(name: string) {
    return cy.contains<HTMLAnchorElement>('#tbodyid .card-title a', name);
  }

  openProduct(name: string) {
    this.productLink(name).should('be.visible').click();
  }
}
