import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges
} from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  ApiService,
  Product,
  discountPercent,
  isLimitedStock,
  originalListPrice
} from '../../../../core/api.service';
import { NotificationService } from '../../../../core/notification.service';
import { AuthService } from '../../../../core/auth.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail implements OnChanges, OnDestroy {
  @Input() productId: string | null = null;
  @Output() close = new EventEmitter<void>();

  product: Product | null = null;
  isLoading = true;
  errorMessage = '';
  selectedIndex = 0;
  imageVisible = true;
  quantity = 1;
  isAddingToCart = false;
  isClosing = false;
  failedImages = new Set<number>();

  private loadSub?: Subscription;
  private closeTimer?: number;
  private fadeTimer?: number;

  constructor(
    private readonly router: Router,
    private readonly apiService: ApiService,
    private readonly notif: NotificationService,
    private readonly auth: AuthService,
    private readonly changeDetector: ChangeDetectorRef
  ) {
    if (typeof document !== 'undefined') {
      document.body.classList.add('modal-open');
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productId'] && this.productId) {
      this.isClosing = false;
      this.quantity = 1;
      this.selectedIndex = 0;
      this.failedImages.clear();
      this.loadProduct(this.productId);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeModal();
  }

  ngOnDestroy(): void {
    this.loadSub?.unsubscribe();
    if (typeof window !== 'undefined') {
      if (this.closeTimer) window.clearTimeout(this.closeTimer);
      if (this.fadeTimer) window.clearTimeout(this.fadeTimer);
    }
    if (typeof document !== 'undefined') {
      document.body.classList.remove('modal-open');
    }
  }

  closeModal(): void {
    if (this.isClosing) return;
    this.isClosing = true;
    this.changeDetector.markForCheck();

    if (typeof document !== 'undefined') {
      document.body.classList.remove('modal-open');
    }

    if (typeof window !== 'undefined') {
      this.closeTimer = window.setTimeout(() => {
        this.close.emit();
      }, 210);
    } else {
      this.close.emit();
    }
  }

  loadProduct(id: string): void {
    this.loadSub?.unsubscribe();
    this.isLoading = true;
    this.errorMessage = '';
    this.changeDetector.markForCheck();

    this.loadSub = this.apiService.getProductById(id).subscribe({
      next: (product) => {
        this.product = product;
        this.selectedIndex = 0;
        this.imageVisible = true;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Product load error:', err);
        this.errorMessage = 'تعذر تحميل تفاصيل المنتج، يرجى المحاولة مرة أخرى';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  get currentImageSrc(): string {
    if (!this.product?.images?.length || this.failedImages.has(this.selectedIndex)) {
      return 'assets/images/placeholder.svg';
    }
    return this.apiService.getImageUrl(this.product.images[this.selectedIndex]);
  }

  getImageAt(index: number, path?: string): string {
    if (!path || this.failedImages.has(index)) {
      return 'assets/images/placeholder.svg';
    }
    return this.apiService.getImageUrl(path);
  }

  onImageError(index: number): void {
    this.failedImages.add(index);
    this.changeDetector.markForCheck();
  }

  selectImage(index: number): void {
    if (!this.product?.images?.length || index === this.selectedIndex) {
      return;
    }
    this.imageVisible = false;
    this.changeDetector.markForCheck();

    if (typeof window !== 'undefined') {
      if (this.fadeTimer) window.clearTimeout(this.fadeTimer);
      this.fadeTimer = window.setTimeout(() => {
        this.selectedIndex = index;
        this.imageVisible = true;
        this.changeDetector.markForCheck();
      }, 150);
    } else {
      this.selectedIndex = index;
      this.imageVisible = true;
    }
  }

  prevImage(): void {
    if (!this.product?.images?.length) return;
    const len = this.product.images.length;
    this.selectImage((this.selectedIndex - 1 + len) % len);
  }

  nextImage(): void {
    if (!this.product?.images?.length) return;
    const len = this.product.images.length;
    this.selectImage((this.selectedIndex + 1) % len);
  }

  increaseQty(): void {
    if (this.isOutOfStock()) return;
    this.quantity++;
  }

  decreaseQty(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  isOutOfStock(): boolean {
    return this.product ? isLimitedStock(this.product) : false;
  }

  stockLabel(): string {
    if (!this.product) return '';
    if (this.isOutOfStock()) return 'غير متوفر حالياً';
    return this.product.stockStatus || 'متوفر وجاهز للشحن';
  }

  addToCart(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً لإضافة منتجات للسلة');
      this.closeModal();
      this.router.navigate(['/login']);
      return;
    }

    if (!this.product) return;

    if (this.isOutOfStock()) {
      this.notif.warning('هذا المنتج غير متوفر حالياً');
      return;
    }

    this.isAddingToCart = true;
    this.changeDetector.markForCheck();

    this.apiService.addToCart(this.product._id, this.quantity).subscribe({
      next: () => {
        this.notif.success(`تمت إضافة ${this.quantity} من "${this.product?.title}" إلى السلة`);
        this.isAddingToCart = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        this.notif.error(err.error?.message || 'تعذر إضافة المنتج للسلة');
        this.isAddingToCart = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  openFullPage(): void {
    if (!this.product) return;
    const id = this.product._id;
    this.closeModal();
    this.router.navigate(['/product', id]);
  }

  filterByCategory(): void {
    const id = this.getCategoryId(this.product?.category);
    if (!id) return;
    this.closeModal();
    this.router.navigate(['/product'], { queryParams: { category: id } });
  }

  filterByBrand(): void {
    const id = this.getBrandId(this.product?.brand);
    if (!id) return;
    this.closeModal();
    this.router.navigate(['/product'], { queryParams: { brand: id } });
  }

  listPrice(): number | null {
    return this.product ? originalListPrice(this.product) : null;
  }

  discountOf(): number {
    return this.product ? discountPercent(this.product) : 0;
  }

  savingsAmount(): number {
    const old = this.listPrice();
    if (!old || !this.product) return 0;
    return Math.max(0, old - this.product.price);
  }

  getCategoryName(cat: any): string {
    if (!cat) return '';
    return typeof cat === 'string' ? cat : cat.name || '';
  }

  getCategoryId(cat: any): string {
    if (!cat) return '';
    return typeof cat === 'string' ? '' : cat._id || '';
  }

  getBrandName(brand: any): string {
    if (!brand) return '';
    return typeof brand === 'string' ? brand : brand.name || '';
  }

  getBrandId(brand: any): string {
    if (!brand) return '';
    return typeof brand === 'string' ? '' : brand._id || '';
  }
}
