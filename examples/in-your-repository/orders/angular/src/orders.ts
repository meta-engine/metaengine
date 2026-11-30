import type { OrdersService } from './api/generated/services/orders.service';

export function loadOrder(orders: OrdersService, id: string) {
  return orders.getOrder(id);
}
