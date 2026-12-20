import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService, CartItem, ShippingAddress } from '../../../../core/api.service';
import { AuthService } from '../../../../core/auth.service';
import { NotificationService } from '../../../../core/notification.service';

@Component({
  selector: 'app-shop',
  standalone: false,
  templateUrl: './shop.html',
  styleUrl: './shop.css',
})
export class Shop implements OnInit, OnDestroy {
  cartItems: CartItem[] = [];
  cartTotal = 0;
  isLoading = true;
  isSubmitting = false;
  submitted = false;
  updatingProductId: string | null = null;
  errorMessage = '';

  shippingAddress: ShippingAddress = { city: 'العراق', street: '', details: '', phone: '' };
  private cartSub?: Subscription;

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly notif: NotificationService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً للوصول إلى السلة');
      this.router.navigate(['/login']);
      return;
    }

    this.shippingAddress.phone = this.auth.getCurrentUser()?.phone || '';
    this.loadCart();

    this.cartSub = this.api.cartUpdated$.subscribe(() => {
      this.loadCart(false);
    });
  }

  ngOnDestroy(): void {
    this.cartSub?.unsubscribe();
  }

  loadCart(showSkeleton = true): void {
    if (showSkeleton) {
      this.isLoading = true;
    }
    this.errorMessage = '';
    this.changeDetector.markForCheck();

    this.api.getCart().subscribe({
      next: (cart) => {
        this.cartItems = (cart.items || []).filter(item => !!item.product);
        this.cartTotal = cart.totalAmount || 0;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Cart load error:', err);
        this.errorMessage = 'تعذر تحميل بيانات السلة';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  get totalQuantity(): number {
    return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  getItemTotal(item: CartItem): number {
    return (item.product.price || 0) * item.quantity;
  }

  getImageUrl(item: CartItem): string {
    const image = item.product.images?.[0];
    return image ? this.api.getImageUrl(image) : 'assets/images/placeholder.svg';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith('placeholder.svg')) {
      img.src = 'assets/images/placeholder.svg';
    }
  }

  updateQuantity(item: CartItem, delta: number): void {
    if (!item.product?._id || this.updatingProductId) return;
    const nextQty = item.quantity + delta;
    if (nextQty <= 0) {
      this.removeItem(item.product._id);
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
        this.loadCart(false);
      }
    });
  }

  removeItem(productId: string): void {
    if (!productId || this.updatingProductId) return;
    this.updatingProductId = productId;
    this.changeDetector.markForCheck();

    this.api.removeFromCart(productId).subscribe({
      next: () => {
        this.updatingProductId = null;
        this.notif.success('تمت إزالة المنتج من السلة');
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        this.updatingProductId = null;
        this.notif.error(err.error?.message || 'تعذر إزالة المنتج');
        this.changeDetector.markForCheck();
      }
    });
  }

  get cityInvalid(): boolean {
    return this.submitted && !this.shippingAddress.city.trim();
  }

  get phoneInvalid(): boolean {
    return this.submitted && !this.shippingAddress.phone.trim();
  }

  get streetInvalid(): boolean {
    return this.submitted && !this.shippingAddress.street.trim();
  }

  submitOrder(): void {
    this.submitted = true;
    const { city, street, phone } = this.shippingAddress;
    if (!city.trim() || !street.trim() || !phone.trim()) {
      this.notif.warning('يرجى تعبئة جميع بيانات التوصيل المطلوبة');
      this.changeDetector.markForCheck();
      return;
    }
    if (!this.cartItems.length) {
      this.notif.warning('سلة المشتريات فارغة');
      return;
    }

    this.isSubmitting = true;
    this.changeDetector.markForCheck();

    this.api.createOrder(this.shippingAddress).subscribe({
      next: () => {
        this.notif.success('تم تأكيد طلبك بنجاح');
        this.isSubmitting = false;
        this.router.navigate(['/orders']);
      },
      error: (error) => {
        this.notif.error(error.error?.message || 'تعذر تأكيد الطلب');
        this.isSubmitting = false;
        this.changeDetector.markForCheck();
      }
    });
  }
}
