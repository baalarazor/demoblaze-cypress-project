import type { HttpClient } from './http-client';
import { API_ROUTES } from './routes';

export interface AddCartItem {
  cartItemId: string;
  cookie: string;
  productId: number;
}

export class CartApi {
  constructor(private readonly http: HttpClient) {}

  addItem(item: AddCartItem) {
    return this.http.post(API_ROUTES.addToCart, {
      id: item.cartItemId,
      cookie: item.cookie,
      prod_id: item.productId,
      flag: true,
    });
  }

  viewCart(cookie: string) {
    return this.http.post(API_ROUTES.viewCart, {
      cookie,
      flag: true,
    });
  }

  deleteCart(cartOwner: string) {
    return this.http.post(API_ROUTES.deleteCart, { cookie: cartOwner });
  }
}
