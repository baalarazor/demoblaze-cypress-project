import type { Credentials } from '../data/credentials';
import { encodeDemoBlazePassword } from '../data/credentials';
import { API_ROUTES } from './routes';
import type { HttpClient } from './http-client';

export class AuthApi {
  constructor(private readonly http: HttpClient) {}

  signUp(credentials: Credentials) {
    return this.http.post(
      API_ROUTES.signUp,
      {
        username: credentials.username,
        password: encodeDemoBlazePassword(credentials.password),
      },
      false,
    );
  }

  login(credentials: Credentials) {
    return this.http.post(
      API_ROUTES.login,
      {
        username: credentials.username,
        password: encodeDemoBlazePassword(credentials.password),
      },
      false,
    );
  }

  checkToken(token: string) {
    return this.http.post(API_ROUTES.checkToken, { token }, false);
  }
}
