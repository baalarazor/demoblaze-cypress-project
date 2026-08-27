export class HeaderComponent {
  openSignUp() {
    cy.get('#signin2').should('be.visible').click();
  }

  openLogin() {
    cy.get('#login2').should('be.visible').click();
  }

  goToCart() {
    cy.get('#cartur').should('be.visible').click();
  }

  loggedInUser() {
    return cy.get('#nameofuser');
  }
}
