import { AuthApi } from '../../support/api/auth.api';
import { CypressHttpClient } from '../../support/api/http-client';
import { createTestUser } from '../../support/data/credentials';
import {
  apiErrorSchema,
  extractAuthToken,
} from '../../support/schemas/demoblaze.schemas';
describe('Verify a new user can create an account', () => {
  const auth = new AuthApi(new CypressHttpClient());

  it('Verify a new user can create an account', () => {
    const user = createTestUser();

    auth.signUp(user).then((response) => {
      expect(response.status).to.equal(200);
      expect(response.body).to.equal('');
    });
  });

  describe('Existing account', () => {
    let user: ReturnType<typeof createTestUser>;

    beforeEach(() => {
      user = createTestUser();

      auth
        .signUp(user)
        .its('status')
        .should('equal', 200);
    });

    it('Verify the same account cannot be created twice', () => {
      auth.signUp(user).then((response) => {
        expect(response.status).to.equal(200);

        expect(
          apiErrorSchema.parse(response.body).errorMessage,
        ).to.equal('This user already exist.');
      });
    });

    it('Verify login fails with an incorrect password', () => {
      const wrongPasswordUser = {
        username: user.username,
        password: `${user.password}_wrong`,
      };

      auth.login(wrongPasswordUser).then((response) => {
        expect(response.status).to.equal(200);

        expect(
          apiErrorSchema.parse(response.body).errorMessage,
        ).to.equal('Wrong password.');
      });
    });

    it('Verify valid credentials return an authentication token', () => {
      auth.login(user).then((response) => {
        expect(response.status).to.equal(200);

        const token = extractAuthToken(response.body);

        expect(token).to.not.be.empty;
      });
    });

    it('Verify the returned token is valid and belongs to the correct user', () => {
      auth.login(user).then((response) => {
        const token = extractAuthToken(response.body);

        auth.checkToken(token).then((response) => {
          expect(response.status).to.equal(200);

          expect(response.body).to.have.nested.property(
            'Item.username',
            user.username,
          );
        });
      });
    });
  });
});