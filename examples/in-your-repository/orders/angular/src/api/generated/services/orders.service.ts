import { BASE_URL } from '../injection-token';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseApiService } from './base-api.service';
import { Order } from '../models/order';

@Injectable()
export class OrdersService extends BaseApiService {

  constructor(
    protected override readonly http: HttpClient,
    @Inject(BASE_URL) baseUrl: string
  ) {
    super(http, baseUrl);
  }

  public getOrder(id: string): Observable<Order> {
    return this.execute<Order>(`/orders/${this.encodePathSegment(id)}`, undefined, { method: 'get', headers: this.createHeaders({ }, 'application/json') });
  }
}
