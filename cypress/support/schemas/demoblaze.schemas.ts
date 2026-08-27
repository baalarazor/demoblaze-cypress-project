import { z } from 'zod';

export const apiErrorSchema = z.object({
  errorMessage: z.string().min(1),
});

export const authTokenResponseSchema = z.string().regex(/^Auth_token: \S+$/);

export const cartResponseSchema = z.object({
  Items: z.array(z.unknown()),
});

export const extractAuthToken = (responseBody: unknown) =>
  authTokenResponseSchema.parse(responseBody).replace('Auth_token: ', '');
