import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private pendingRequests = 0;
  private readonly _isLoading$ = new BehaviorSubject<boolean>(false);
  readonly isLoading$: Observable<boolean> = this._isLoading$.asObservable();
  readonly isLoadingSignal = signal<boolean>(false);

  show(): void {
    this.pendingRequests++;
    if (this.pendingRequests === 1) {
      this._isLoading$.next(true);
      this.isLoadingSignal.set(true);
    }
  }

  hide(): void {
    if (this.pendingRequests > 0) {
      this.pendingRequests--;
    }
    if (this.pendingRequests === 0) {
      this._isLoading$.next(false);
      this.isLoadingSignal.set(false);
    }
  }

  get isLoading(): boolean {
    return this.pendingRequests > 0;
  }
}
