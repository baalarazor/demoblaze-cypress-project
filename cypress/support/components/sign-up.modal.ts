import type { Credentials } from '../data/credentials';
import { ModalComponent } from './modal.component';

export class SignUpModal {
  private readonly modal = new ModalComponent('#signInModal');

  root() {
    return this.modal.root();
  }

  fill(credentials: Credentials) {
    this.modal.ready().within(() => {
      cy.get('#sign-username').clear();
      cy.get('#sign-username').type(credentials.username);
      cy.get('#sign-password').clear({ log: false });
      cy.get('#sign-password').type(credentials.password, { log: false });
    });
  }

  submit() {
    this.modal.button(/^Sign up$/).click();
  }
}
