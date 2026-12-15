import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { ApiService, Product } from './api.service';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly favoritesSubject = new BehaviorSubject<Product[]>([]);
  readonly favorites$: Observable<Product[]> = this.favoritesSubject.asObservable();
  readonly favoritesSignal = signal<Product[]>([]);
  readonly favoriteCountSignal = signal<number>(0);
  readonly favoritesLoadingSignal = signal(false);
  private favoritesRequest?: Subscription;

  constructor(
    private readonly apiService: ApiService,
    private readonly authService: AuthService,
    private readonly notif: NotificationService
  ) {
    this.authService.authenticated$.subscribe((isLoggedIn) => {
      if (isLoggedIn) {
        this.loadFavorites();
        return;
      }

      this.favoritesRequest?.unsubscribe();
      this.favoritesLoadingSignal.set(false);
      this.setFavorites([]);
    });
  }

  loadFavorites(): void {
    if (!this.authService.isLoggedIn()) {
      this.favoritesLoadingSignal.set(false);
      this.setFavorites([]);
      return;
    }

    this.favoritesRequest?.unsubscribe();
    this.favoritesLoadingSignal.set(true);
    this.favoritesRequest = this.apiService.getFavorites().subscribe({
      next: (favs) => {
        if (this.authService.isLoggedIn()) {
          this.setFavorites(favs || []);
        }
        this.favoritesLoadingSignal.set(false);
      },
      error: () => {
        this.favoritesLoadingSignal.set(false);

      }
    });
  }

  setFavorites(items: Product[]): void {
    this.favoritesSubject.next(items);
    this.favoritesSignal.set(items);
    this.favoriteCountSignal.set(items.length);
  }

  isInFavorites(productId: string): boolean {
    return this.favoritesSubject.value.some(p => p._id === productId);
  }

  toggleFavorite(product: Product): void {
    if (!this.authService.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول لحفظ المنتجات في المفضلة');
      return;
    }

    this.apiService.toggleFavorite(product._id).subscribe({
      next: (res) => {
        if (res.favorites) {
          this.setFavorites(res.favorites);
        }
        if (res.added) {
          this.notif.success('❤️ تم إضافة المنتج للمفضلة');
        } else {
          this.notif.info('تم إزالة المنتج من المفضلة');
        }
      },
      error: (err) => {
        this.notif.error(err.error?.message || 'تعذر تعديل المفضلة');
      }
    });
  }

  removeFavorite(productId: string): void {
    if (!this.authService.isLoggedIn()) return;

    this.apiService.removeFavorite(productId).subscribe({
      next: (res) => {
        if (res.favorites) {
          this.setFavorites(res.favorites);
        }
        this.notif.info('تم إزالة المنتج من المفضلة');
      },
      error: (err) => {
        this.notif.error(err.error?.message || 'تعذر إزالة المنتج من المفضلة');
      }
    });
  }

  clearFavorites(): void {
    this.setFavorites([]);
  }

  get favorites(): Product[] {
    return this.favoritesSubject.value;
  }

  get count(): number {
    return this.favoritesSubject.value.length;
  }
}
