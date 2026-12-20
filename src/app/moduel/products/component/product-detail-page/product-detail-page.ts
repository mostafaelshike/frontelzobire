import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  ApiService,
  Product,
  discountPercent,
  isLimitedStock,
  originalListPrice
} from '../../../../core/api.service';
import { AuthService } from '../../../../core/auth.service';
import { NotificationService } from '../../../../core/notification.service';

@Component({
  selector: 'app-product-detail-page',
  standalone: false,
  templateUrl: './product-detail-page.html',
  styleUrl: './product-detail-page.css'
})
export class ProductDetailPage implements OnInit, OnDestroy {
  product: Product | null = null;
  relatedProducts: Product[] = [];
  isLoading = true;
  isRelatedLoading = false;
  errorMessage = '';

  selectedIndex = 0;
  imageVisible = true;
  quantity = 1;
  isAddingToCart = false;
  addingRelatedId: string | null = null;
  quickViewProductId: string | null = null;
  failedImages = new Set<number>();

  private routeSub?: Subscription;
  private productSub?: Subscription;
  private relatedSub?: Subscription;
  private fadeTimer?: number;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly api: ApiService,
    private readonly auth: AuthService,
    private readonly notif: NotificationService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadProduct(id);
      } else {
        this.router.navigate(['/product']);
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.productSub?.unsubscribe();
    this.relatedSub?.unsubscribe();
    if (typeof window !== 'undefined' && this.fadeTimer) {
      window.clearTimeout(this.fadeTimer);
    }
  }

  loadProduct(id: string): void {
    this.productSub?.unsubscribe();
    this.relatedSub?.unsubscribe();
    this.isLoading = true;
    this.errorMessage = '';
    this.quantity = 1;
    this.selectedIndex = 0;
    this.failedImages.clear();
    this.relatedProducts = [];
    this.cdr.markForCheck();

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    this.productSub = this.api.getProductById(id).subscribe({
      next: (product) => {
        this.product = product;
        this.imageVisible = true;
        this.isLoading = false;
        this.cdr.markForCheck();
        this.loadRelatedProducts(product);
      },
      error: (err) => {
        console.error('Product page load error:', err);
        this.errorMessage = 'تعذر تحميل تفاصيل هذا المنتج';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  private loadRelatedProducts(product: Product): void {
    const categoryId = this.getCategoryId(product.category);
    this.isRelatedLoading = true;
    this.cdr.markForCheck();

    this.relatedSub = this.api.getProductsPage({
      category: categoryId || undefined,
      limit: 6,
      page: 1
    }).subscribe({
      next: (res) => {
        const filtered = (res.products || []).filter(item => item._id !== product._id);
        if (filtered.length > 0 || !categoryId) {
          this.relatedProducts = filtered.slice(0, 4);
          this.isRelatedLoading = false;
          this.cdr.markForCheck();
          return;
        }
        this.api.getProductsPage({ limit: 6, page: 1 }).subscribe({
          next: (fallback) => {
            this.relatedProducts = (fallback.products || [])
              .filter(item => item._id !== product._id)
              .slice(0, 4);
            this.isRelatedLoading = false;
            this.cdr.markForCheck();
          },
          error: () => {
            this.isRelatedLoading = false;
            this.cdr.markForCheck();
          }
        });
      },
      error: () => {
        this.isRelatedLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  get currentImageSrc(): string {
    if (!this.product?.images?.length || this.failedImages.has(this.selectedIndex)) {
      return 'assets/images/placeholder.svg';
    }
    return this.api.getImageUrl(this.product.images[this.selectedIndex]);
  }

  getImageAt(index: number, path?: string): string {
    if (!path || this.failedImages.has(index)) {
      return 'assets/images/placeholder.svg';
    }
    return this.api.getImageUrl(path);
  }

  onImageError(index: number): void {
    this.failedImages.add(index);
    this.cdr.markForCheck();
  }

  selectImage(index: number): void {
    if (!this.product?.images?.length || index === this.selectedIndex) return;
    this.imageVisible = false;
    this.cdr.markForCheck();

    if (typeof window !== 'undefined') {
      if (this.fadeTimer) window.clearTimeout(this.fadeTimer);
      this.fadeTimer = window.setTimeout(() => {
        this.selectedIndex = index;
        this.imageVisible = true;
        this.cdr.markForCheck();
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
    return this.product.stockStatus || 'متوفر — جاهز للشحن';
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

  addToCart(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً لإضافة منتجات للسلة');
      this.router.navigate(['/login']);
      return;
    }
    if (!this.product || this.isOutOfStock()) return;

    this.isAddingToCart = true;
    this.cdr.markForCheck();

    this.api.addToCart(this.product._id, this.quantity).subscribe({
      next: () => {
        this.isAddingToCart = false;
        this.notif.success(`تمت إضافة ${this.quantity} من "${this.product?.title}" للسلة`);
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isAddingToCart = false;
        this.notif.error(err.error?.message || 'تعذر إضافة المنتج للسلة');
        this.cdr.markForCheck();
      }
    });
  }

  addRelatedToCart(product: Product): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً لإضافة منتجات للسلة');
      this.router.navigate(['/login']);
      return;
    }

    this.addingRelatedId = product._id;
    this.cdr.markForCheck();

    this.api.addToCart(product._id, 1).subscribe({
      next: () => {
        this.addingRelatedId = null;
        this.notif.success(`تمت إضافة "${product.title}" للسلة`);
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.addingRelatedId = null;
        this.notif.error(err.error?.message || 'تعذر إضافة المنتج للسلة');
        this.cdr.markForCheck();
      }
    });
  }

  openQuickView(product: Product): void {
    this.quickViewProductId = product._id;
    this.cdr.markForCheck();
  }

  closeQuickView(): void {
    this.quickViewProductId = null;
    this.cdr.markForCheck();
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
