import { BASE_URL } from '../injection-token';
import { Injectable } from '@angular/core';
import { Inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class BaseApiService {

  protected readonly baseUrl: string;
  protected defaultHeaders: Record<string, string> = {};

  constructor(
    protected readonly http: HttpClient,
    @Inject(BASE_URL) baseUrl: string
  ) {
    this.baseUrl = baseUrl;
  }

  /**
   * Builds the full URL for an API endpoint
   */
  protected buildUrl(path: string): string {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${this.baseUrl}${cleanPath}`;
  }

  /**
   * Creates HTTP headers with defaults
   */
  protected createHeaders(additionalHeaders?: Record<string, string> | HttpHeaders, accept?: string): HttpHeaders {
    if (additionalHeaders instanceof HttpHeaders) return additionalHeaders;
    if (accept === undefined) return new HttpHeaders({ ...this.defaultHeaders, ...additionalHeaders });
    let headers = new HttpHeaders(this.defaultHeaders);
    for (const [name, value] of Object.entries(additionalHeaders ?? {})) headers = headers.set(name, value);
    if (!headers.has('Accept')) headers = headers.set('Accept', accept);
    return headers;
  }

  /**
   * Converts an object to HTTP params that can be passed directly to HttpClient
   */
  protected createParams(params?: unknown): HttpParams {
    let httpParams = new HttpParams();
    if (!params) return httpParams;
    // Type guard to ensure params is an object
    if (typeof params !== 'object') {
      return httpParams;
    }
    // Now we can safely treat params as Record<string, unknown>
    const recordParams = params as Record<string, unknown>;
    for (const key of Object.keys(recordParams)) {
      const value = recordParams[key];
      if (value === undefined) continue;
      if (value instanceof Date) {
        httpParams = httpParams.set(key, value.toISOString());
      } else if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
      ) {
        httpParams = httpParams.set(key, value.toString());
      } else if (
        Array.isArray(value) &&
        value.every(v => typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')
      ) {
        value.forEach(v => {
          httpParams = httpParams.append(key, v.toString());
        });
      } else {
        httpParams = httpParams.set(key, String(value));
      }
    }
    return httpParams;
  }

  protected encodePathSegment(value: unknown): string {
    const segment = String(value);
    if (segment === '.' || segment === '..') {
      throw new TypeError(`Path parameter value '${segment}' is a dot segment and cannot be sent`);
    }
    return encodeURIComponent(segment);
  }

  /**
   * Executes an HTTP request through the configured pipeline.
   * Internalizes buildUrl, the HttpClient call, and any configured pipeline
   * operators so every service method body collapses to a single call.
   * @param path The API path (e.g. '/orders' or '/pkg.Service/Method')
   * @param body Optional request body
   * @param options Optional per-call overrides (method, params, headers)
   * @returns Observable<T>
   */
  protected execute<T>(
    path: string,
    body?: unknown,
    options?: { method?: string; params?: HttpParams; headers?: Record<string, string> | HttpHeaders; }
  ): Observable<T> {
    const url = this.buildUrl(path);
    return this.http.request<T>(
      options?.method ?? 'POST',
      url,
      { body, params: options?.params, headers: this.createHeaders(options?.headers) }
    );
  }
}
