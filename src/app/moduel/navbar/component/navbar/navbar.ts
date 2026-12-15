
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService, CartItem, Product } from '../../../../core/api.service';
import { AuthService } from '../../../../core/auth.service';
import { NotificationService } from '../../../../core/notification.service';
import { FavoritesService } from '../../../../core/favorites.service';
import { LoadingService } from '../../../../core/loading.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit, OnDestroy {
  isMenuOpen = false;
  isCartOpen = false;
  isWishlistOpen = false;
  isSearchOpen = false;

  searchQuery = '';

  cartItems: CartItem[] = [];
  cartTotal = 0;
  isCartLoading = false;
  isPlacingOrder = false;
  isLoggedIn = false;

  private subs: Subscription[] = [];
  private cartRequest?: Subscription;

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly notif: NotificationService,
    public readonly favoritesService: FavoritesService,
    public readonly loadingService: LoadingService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.subs.push(this.auth.authenticated$.subscribe((isLoggedIn) => {
      this.isLoggedIn = isLoggedIn;
      if (isLoggedIn) {
        this.loadCart();
      } else {
        this.cartRequest?.unsubscribe();
        this.isCartLoading = false;
        this.cartItems = [];
        this.cartTotal = 0;
        this.closeAll();
      }
      this.changeDetector.markForCheck();
    }));
    this.subs.push(this.api.cartUpdated$.subscribe(() => {
      if (this.auth.isLoggedIn()) {
        this.loadCart();
      }
    }));
  }

  ngOnDestroy(): void {
    this.subs.forEach(sub => sub.unsubscribe());
    this.cartRequest?.unsubscribe();
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;

    if (this.isMenuOpen) {
      this.isCartOpen = false;
      this.isWishlistOpen = false;
      this.isSearchOpen = false;
    }
  }

  toggleCart(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول للوصول إلى السلة');
      this.router.navigate(['/login']);
      return;
    }

    this.isCartOpen = !this.isCartOpen;

    if (this.isCartOpen) {
      this.isMenuOpen = false;
      this.isWishlistOpen = false;
      this.isSearchOpen = false;
      this.loadCart();
    }
  }

  toggleWishlist(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول لعرض المفضلة');
      this.router.navigate(['/login']);
      return;
    }

    this.isWishlistOpen = !this.isWishlistOpen;

    if (this.isWishlistOpen) {
      this.isMenuOpen = false;
      this.isCartOpen = false;
      this.isSearchOpen = false;
      this.favoritesService.loadFavorites();
    }
  }

  openSearch(): void {
    this.isSearchOpen = !this.isSearchOpen;

    if (this.isSearchOpen) {
      this.isMenuOpen = false;
      this.isCartOpen = false;
      this.isWishlistOpen = false;
    }
  }

  doSearch(): void {
    const query = this.searchQuery.trim();

    if (!query) {
      this.notif.warning('اكتب كلمة للبحث أولاً');
      return;
    }

    this.closeAll();

    this.router.navigate(['/product'], {
      queryParams: { q: query }
    });
  }

  onSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.doSearch();
    }
  }

  closeAll(): void {
    this.isMenuOpen = false;
    this.isCartOpen = false;
    this.isWishlistOpen = false;
    this.isSearchOpen = false;
  }

  goToUser(): void {
    this.closeAll();

    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/profile']);
    } else {
      this.router.navigate(['/login']);
    }
  }

  goToCartPage(): void {
    this.closeAll();
    this.router.navigate(['/shop']);
  }

  goToProducts(): void {
    this.closeAll();
    this.router.navigate(['/product']);
  }

  loadCart(): void {
    if (!this.auth.isLoggedIn()) {
      this.isCartLoading = false;
      this.cartItems = [];
      this.cartTotal = 0;
      return;
    }

    this.cartRequest?.unsubscribe();
    this.isCartLoading = true;
    this.changeDetector.markForCheck();
    this.cartRequest = this.api.getCart().subscribe({
      next: (res) => {
        if (this.auth.isLoggedIn()) {
          this.cartItems = res.items || [];
          this.cartTotal = res.totalAmount || 0;
        }
        this.isCartLoading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.isCartLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  removeFromCart(productId: string): void {
    this.api.removeFromCart(productId).subscribe({
      next: () => {
        this.notif.success('تمت إزالة المنتج من السلة');
      },
      error: () => {
        this.notif.error('تعذر إزالة المنتج');
      }
    });
  }

  placeOrder(): void {
    this.isPlacingOrder = true;

    const user = this.auth.getCurrentUser();

    this.api.createOrder({
      city: 'العراق',
      street: 'غير محدد',
      details: 'يتم التواصل لتأكيد العنوان',
      phone: user?.phone || ''
    }).subscribe({
      next: () => {
        this.notif.success('🎉 تم إنشاء طلبك بنجاح!');
        this.isCartOpen = false;
        this.isPlacingOrder = false;
        this.cartItems = [];
        this.cartTotal = 0;
        this.router.navigate(['/orders']);
      },
      error: () => {
        this.notif.error('تعذر إنشاء الطلب، حاول مرة أخرى');
        this.isPlacingOrder = false;
      }
    });
  }

  get cartCount(): number {
    return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  getCartItemImage(item: CartItem): string {
    const img = item.product?.images?.[0];

    return img
      ? this.api.getImageUrl(img)
      : 'assets/images/placeholder.png';
  }

  getCartItemTotal(item: CartItem): number {
    return (item.product?.price || 0) * item.quantity;
  }

  get wishlistItems(): Product[] {
    return this.favoritesService.favoritesSignal();
  }

  get wishlistCount(): number {
    return this.favoritesService.favoriteCountSignal();
  }

  removeFromWishlist(productId: string): void {
    this.favoritesService.removeFavorite(productId);
  }

  getWishlistImageUrl(product: Product): string {
    const img = product.images?.[0];

    return img
      ? this.api.getImageUrl(img)
      : 'assets/images/placeholder.png';
  }
}