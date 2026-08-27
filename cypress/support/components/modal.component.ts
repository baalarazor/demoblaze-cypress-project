export class ModalComponent {
  constructor(private readonly selector: string) {}

  root() {
    return cy.get(this.selector);
  }

  ready() {
    return this.root().should('be.visible').and('have.css', 'opacity', '1');
  }

  button(name: string | RegExp) {
    return this.ready().contains('button', name);
  }
}
