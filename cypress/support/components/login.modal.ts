import type { Credentials } from '../data/credentials';
import { ModalComponent } from './modal.component';

export class LoginModal {
  private readonly modal = new ModalComponent('#logInModal');

  root() {
    return this.modal.root();
  }

  fill(credentials: Credentials) {
    this.modal.ready().within(() => {
      cy.get('#loginusername').clear();
      cy.get('#loginusername').type(credentials.username);
      cy.get('#loginpassword').clear({ log: false });
      cy.get('#loginpassword').type(credentials.password, { log: false });
    });
  }

  submit() {
    this.modal.button(/^Log in$/).click();
  }
}
