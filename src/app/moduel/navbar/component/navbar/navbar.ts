import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService, CartItem } from '../../../../core/api.service';
import { AuthService } from '../../../../core/auth.service';
import { NotificationService } from '../../../../core/notification.service';
import { LoadingService } from '../../../../core/loading.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit, OnDestroy {
  @ViewChild('searchInput') private searchInput?: ElementRef<HTMLInputElement>;

  isMenuOpen = false;
  isCartOpen = false;
  isSearchOpen = false;
  isScrolled = false;

  searchQuery = '';

  cartItems: CartItem[] = [];
  cartTotal = 0;
  isCartLoading = false;
  updatingProductId: string | null = null;
  isLoggedIn = false;
  userName = '';

  private subs: Subscription[] = [];
  private cartRequest?: Subscription;

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly notif: NotificationService,
    public readonly loadingService: LoadingService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.subs.push(this.auth.authenticated$.subscribe((isLoggedIn) => {
      this.isLoggedIn = isLoggedIn;
      this.userName = isLoggedIn ? (this.auth.getCurrentUser()?.name || '') : '';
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

  @HostListener('window:scroll')
  onScroll(): void {
    if (typeof window === 'undefined') return;
    const scrolled = window.scrollY > 18;
    if (scrolled !== this.isScrolled) {
      this.isScrolled = scrolled;
      this.changeDetector.markForCheck();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isMenuOpen || this.isCartOpen || this.isSearchOpen) {
      this.closeAll();
    }
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
    if (this.isMenuOpen) {
      this.isCartOpen = false;
      this.isSearchOpen = false;
    }
  }

  toggleCart(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول للوصول إلى سلة التسوق');
      this.router.navigate(['/login']);
      return;
    }

    this.isCartOpen = !this.isCartOpen;
    if (this.isCartOpen) {
      this.isMenuOpen = false;
      this.isSearchOpen = false;
      this.loadCart();
    }
  }

  openSearch(): void {
    this.isSearchOpen = !this.isSearchOpen;
    if (this.isSearchOpen) {
      this.isMenuOpen = false;
      this.isCartOpen = false;
      setTimeout(() => {
        this.searchInput?.nativeElement.focus({ preventScroll: true });
      }, 60);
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

  quickSearch(term: string): void {
    this.searchQuery = term;
    this.doSearch();
  }

  onSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.doSearch();
    }
  }

  closeAll(): void {
    this.isMenuOpen = false;
    this.isCartOpen = false;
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

  openProductFromCart(productId: string): void {
    this.closeAll();
    this.router.navigate(['/product', productId]);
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
          this.cartItems = (res.items || []).filter(item => !!item.product);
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

  updateQuantity(item: CartItem, delta: number): void {
    if (!item.product?._id || this.updatingProductId) return;
    const nextQty = item.quantity + delta;
    if (nextQty <= 0) {
      this.removeFromCart(item.product._id);
      return;
    }

    this.updatingProductId = item.product._id;
    this.changeDetector.markForCheck();

    this.api.updateCartItemQuantity(item.product._id, nextQty).subscribe({
      next: () => {
        this.updatingProductId = null;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        this.updatingProductId = null;
        this.notif.error(err.error?.message || 'تعذر تحديث الكمية');
        this.loadCart();
      }
    });
  }

  removeFromCart(productId: string): void {
    if (!productId || this.updatingProductId) return;
    this.updatingProductId = productId;
    this.changeDetector.markForCheck();

    this.api.removeFromCart(productId).subscribe({
      next: () => {
        this.updatingProductId = null;
        this.notif.success('تمت إزالة المنتج من السلة');
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.updatingProductId = null;
        this.notif.error('تعذر إزالة المنتج');
        this.changeDetector.markForCheck();
      }
    });
  }

  get cartCount(): number {
    return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  get firstName(): string {
    return this.userName ? this.userName.trim().split(/\s+/)[0] : '';
  }

  getCartItemImage(item: CartItem): string {
    const img = item.product.images?.[0];
    return img ? this.api.getImageUrl(img) : 'assets/images/placeholder.svg';
  }

  onCartImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith('placeholder.svg')) {
      img.src = 'assets/images/placeholder.svg';
    }
  }

  getCartItemTotal(item: CartItem): number {
    return (item.product.price || 0) * item.quantity;
  }
}
