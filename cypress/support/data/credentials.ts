export interface Credentials {
  username: string;
  password: string;
}

export const createTestUser = () => {
  const uniqueId = crypto.randomUUID().replaceAll('-', '').slice(0, 16);

  return {
    username: `qa_${uniqueId}`,
    password: `Qa1!${uniqueId}Z9#`,
  };
};

export const encodeDemoBlazePassword = (password: string) => btoa(password);
