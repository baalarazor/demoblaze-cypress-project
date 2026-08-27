export const observeApi = (method: string, path: string, alias: string) => {
  const apiUrl = String(Cypress.expose('apiUrl'));
  cy.intercept(method, new URL(path, `${apiUrl}/`).toString()).as(alias);
};
