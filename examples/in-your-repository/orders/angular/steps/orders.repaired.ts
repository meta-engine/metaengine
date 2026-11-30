import type { OrdersService } from './api/generated/services/orders.service';

export function loadOrder(orders: OrdersService, id: string, region: string) {
  return orders.getOrder(id, region);
}
