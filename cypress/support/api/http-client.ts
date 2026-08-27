type ApiResponse = Cypress.Chainable<Cypress.Response<unknown>>;

export interface HttpClient {
  post(path: string, body: object, log?: boolean): ApiResponse;
}

export class CypressHttpClient implements HttpClient {
  constructor(
    private readonly baseUrl = String(Cypress.expose('apiUrl')),
    private readonly timeoutMs = Number(Cypress.expose('apiTimeoutMs')),
  ) {}

  post(path: string, body: object, log = true) {
    return cy.request({
      method: 'POST',
      url: this.url(path),
      body,
      timeout: this.timeoutMs,
      log,
    });
  }

  private url(path: string) {
    return new URL(path, `${this.baseUrl}/`).toString();
  }
}
