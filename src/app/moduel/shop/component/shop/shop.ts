import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService, CartItem, ShippingAddress } from '../../../../core/api.service';
import { AuthService } from '../../../../core/auth.service';
import { NotificationService } from '../../../../core/notification.service';

@Component({
  selector: 'app-shop',
  standalone: false,
  templateUrl: './shop.html',
  styleUrl: './shop.css',
})
export class Shop implements OnInit {
  cartItems: CartItem[] = [];
  cartTotal = 0;
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';
  shippingAddress: ShippingAddress = { city: 'العراق', street: '', details: '', phone: '' };

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly notif: NotificationService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً');
      this.router.navigate(['/login']);
      return;
    }

    this.shippingAddress.phone = this.auth.getCurrentUser()?.phone || '';
    this.loadCart();
  }

  loadCart(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.api.getCart().subscribe({
      next: (cart) => {
        this.cartItems = cart.items || [];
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

  getItemTotal(item: CartItem): number {
    return (item.product?.price || 0) * item.quantity;
  }

  getImageUrl(item: CartItem): string {
    const image = item.product?.images?.[0];
    return image ? this.api.getImageUrl(image) : 'assets/images/placeholder.png';
  }

  submitOrder(): void {
    const { city, street, details, phone } = this.shippingAddress;
    if (!city.trim() || !street.trim() || !phone.trim()) {
      this.notif.warning('يرجى تعبئة بيانات التوصيل الأساسية (المدينة، الشارع، الهاتف)');
      return;
    }
    if (!this.cartItems.length) {
      this.notif.warning('السلة فارغة');
      return;
    }

    this.isSubmitting = true;
    this.api.createOrder(this.shippingAddress).subscribe({
      next: () => {
        this.notif.success('✅ تم تأكيد طلبك بنجاح!');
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
