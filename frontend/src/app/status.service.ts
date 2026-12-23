import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';

export interface BackendStatus {
  service: string;
  status: string;
  time: string;
}

/** Asks the Spring Boot backend if it is alive. Same-origin URL: proxied in dev, nginx in Docker. */
@Injectable({ providedIn: 'root' })
export class StatusService {
  private readonly http = inject(HttpClient);

  backendStatus(): Observable<string> {
    return this.http.get<BackendStatus>('/api/v1/status').pipe(
      map((res) => res.status),
      catchError(() => of('DOWN')),
    );
  }
}
