import { AuthApi } from '../../support/api/auth.api';
import { CypressHttpClient } from '../../support/api/http-client';
import { observeApi } from '../../support/api/intercepts';
import { API_ROUTES } from '../../support/api/routes';
import { HeaderComponent } from '../../support/components/header.component';
import { LoginModal } from '../../support/components/login.modal';
import { SignUpModal } from '../../support/components/sign-up.modal';
import {
  createTestUser,
  encodeDemoBlazePassword,
  type Credentials,
} from '../../support/data/credentials';
import { apiErrorSchema, authTokenResponseSchema } from '../../support/schemas/demoblaze.schemas';

describe('Authentication smoke tests', () => {
  const auth = new AuthApi(new CypressHttpClient());
  const header = new HeaderComponent();
  const login = new LoginModal();
  const signUp = new SignUpModal();

  const submitLogin = (credentials: Credentials, expectedError?: string) => {
    observeApi('POST', API_ROUTES.login, 'login');

    cy.window().then((window) => {
      cy.stub(window, 'alert').as('loginAlert');
    });

    header.openLogin();
    login.fill(credentials);
    login.submit();

    cy.wait('@login').then(({ request, response }) => {
      expect(response?.statusCode).to.equal(200);
      expect(request.body).to.deep.equal({
        username: credentials.username,
        password: encodeDemoBlazePassword(credentials.password),
      });

      if (expectedError) {
        expect(apiErrorSchema.parse(response?.body).errorMessage).to.equal(expectedError);
      } else {
        expect(authTokenResponseSchema.safeParse(response?.body).success).to.equal(true);
      }
    });
  };

  it('Verify a customer can sign up', () => {
    const user = createTestUser();

    cy.visit('/');

    observeApi('POST', API_ROUTES.signUp, 'signUp');

    cy.window().then((window) => {
      cy.stub(window, 'alert').as('signUpAlert');
    });

    header.openSignUp();
    signUp.fill(user);
    signUp.submit();

    cy.wait('@signUp').then(({ request, response }) => {
      expect(response?.statusCode).to.equal(200);
      expect(request.body).to.deep.equal({
        username: user.username,
        password: encodeDemoBlazePassword(user.password),
      });
    });

    cy.get('@signUpAlert').should('have.been.calledOnceWith', 'Sign up successful.');
    signUp.root().should('not.be.visible');
  });

  describe('Login', () => {
    let user: ReturnType<typeof createTestUser>;

    beforeEach(() => {
      user = createTestUser();
      auth.signUp(user).its('status').should('equal', 200);
      cy.visit('/');
    });

    it('Verify a customer can log in with valid credentials', () => {
      submitLogin(user);

      header.loggedInUser().should('be.visible').and('have.text', `Welcome ${user.username}`);
      login.root().should('not.be.visible');
    });

    it('Verify login fails with a wrong username', () => {
      const wrongUsername = {
        username: `${user.username}_wrong`,
        password: user.password,
      };

      submitLogin(wrongUsername, 'User does not exist.');

      cy.get('@loginAlert').should('have.been.calledOnceWith', 'User does not exist.');
      login.root().should('be.visible');
    });

    it('Verify login fails with a wrong password', () => {
      const wrongPassword = {
        username: user.username,
        password: `${user.password}_wrong`,
      };

      submitLogin(wrongPassword, 'Wrong password.');

      cy.get('@loginAlert').should('have.been.calledOnceWith', 'Wrong password.');
      login.root().should('be.visible');
    });

    it('Verify login fails with a wrong username and password', () => {
      const wrongCredentials = {
        username: `${user.username}_wrong`,
        password: `${user.password}_wrong`,
      };

      submitLogin(wrongCredentials, 'User does not exist.');

      cy.get('@loginAlert').should('have.been.calledOnceWith', 'User does not exist.');
      login.root().should('be.visible');
    });
  });
});
