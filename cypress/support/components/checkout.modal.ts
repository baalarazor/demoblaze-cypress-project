import type { OrderData } from '../data/order-data';
import { ModalComponent } from './modal.component';

export class CheckoutModal {
  private readonly modal = new ModalComponent('#orderModal');

  root() {
    return this.modal.root();
  }

  fill(order: OrderData) {
    this.setField('#name', order.name);
    this.setField('#country', order.country);
    this.setField('#city', order.city);
    this.setField('#card', order.card, false);
    this.setField('#month', order.month);
    this.setField('#year', order.year);
  }

  submit() {
    this.modal.button(/^Purchase$/).click();
  }

  close() {
    this.modal.button(/^Close$/).click();
  }

  receipt() {
    return cy.get('.sweet-alert');
  }

  confirmReceipt() {
    this.receipt().should('be.visible').contains('button', /^OK$/).click();
  }

  private setField(selector: string, value: string, log = true) {
    this.modal
      .ready()
      .find(selector)
      .clear({ log })
      .then(($input) => {
        if (value.length > 0) {
          cy.wrap($input, { log }).type(value, { log });
        }
      });
  }
}
