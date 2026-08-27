export interface ProductData {
  id: number;
  name: string;
  price: number;
}

export const products: readonly ProductData[] = [
  { id: 1, name: 'Samsung galaxy s6', price: 360 },
  { id: 2, name: 'Nokia lumia 1520', price: 820 },
  { id: 3, name: 'Nexus 6', price: 650 },
  { id: 4, name: 'Samsung galaxy s7', price: 800 },
  { id: 5, name: 'Iphone 6 32gb', price: 790 },
  { id: 6, name: 'Sony xperia z5', price: 320 },
  { id: 7, name: 'HTC One M9', price: 700 },
  { id: 8, name: 'Sony vaio i5', price: 790 },
  { id: 9, name: 'Sony vaio i7', price: 790 },
  { id: 10, name: 'Apple monitor 24', price: 400 },
  { id: 11, name: 'MacBook air', price: 700 },
  { id: 12, name: 'Dell i7 8gb', price: 700 },
  { id: 13, name: '2017 Dell 15.6 Inch', price: 700 },
  { id: 14, name: 'ASUS Full HD', price: 230 },
  { id: 15, name: 'MacBook Pro', price: 1100 },
] as const;

export const totalPrice = (items: readonly ProductData[]) =>
  items.reduce((total, item) => total + item.price, 0);
