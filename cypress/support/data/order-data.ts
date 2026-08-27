export interface OrderData {
  card: string;
  city: string;
  country: string;
  month: string;
  name: string;
  year: string;
}

const defaultOrder: OrderData = {
  name: 'QA Automation',
  country: 'Testland',
  city: 'Test City',
  card: '4111111111111111',
  month: '12',
  year: '2030',
};

export const createOrderData = (overrides: Partial<OrderData> = {}) => ({
  ...defaultOrder,
  ...overrides,
});
