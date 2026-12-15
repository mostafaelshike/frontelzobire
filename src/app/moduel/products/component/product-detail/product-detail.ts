import { ChangeDetectorRef, Component, EventEmitter, HostListener, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService, Product } from '../../../../core/api.service';
import { NotificationService } from '../../../../core/notification.service';
import { AuthService } from '../../../../core/auth.service';
import { FavoritesService } from '../../../../core/favorites.service';

@Component({
  selector: 'app-product-detail',
  standalone: false,
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail implements OnChanges {
  @Input() productId: string | null = null;
  @Output() close = new EventEmitter<void>();
  product: Product | null = null;
  isLoading = true;
  errorMessage = '';
  selectedImage = '';
  quantity = 1;
  isAddingToCart = false;

  constructor(
    private readonly router: Router,
    private readonly apiService: ApiService,
    private readonly notif: NotificationService,
    private readonly auth: AuthService,
    public readonly favoritesService: FavoritesService,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productId'] && this.productId) {
      this.loadProduct(this.productId);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeModal();
  }

  closeModal(): void {
    this.close.emit();
  }

  loadProduct(id: string): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.getProductById(id).subscribe({
      next: (product) => {
        this.product = product;
        this.selectedImage = product.images?.[0] || '';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Product load error:', err);
        this.errorMessage = 'تعذر تحميل تفاصيل المنتج';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  selectImage(img: string): void {
    this.selectedImage = img;
  }

  increaseQty(): void {
    this.quantity++;
  }

  decreaseQty(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  isOutOfStock(): boolean {
    if (!this.product) return false;
    return this.product.stockStatus === 'غير متوفر' || this.product.stockStatus === 'out_of_stock';
  }

  addToCart(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً لإضافة منتجات للسلة');
      this.router.navigate(['/login']);
      return;
    }

    if (!this.product) return;

    if (this.isOutOfStock()) {
      this.notif.warning('هذا المنتج غير متوفر حاليًا');
      return;
    }

    this.isAddingToCart = true;
    this.apiService.addToCart(this.product._id, this.quantity).subscribe({
      next: () => {
        this.notif.success('✅ تمت إضافة المنتج للسلة بنجاح');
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

  isInWishlist(productId?: string): boolean {
    if (!productId) return false;
    return this.favoritesService.isInFavorites(productId);
  }

  toggleWishlist(): void {
    if (!this.product) return;
    this.favoritesService.toggleFavorite(this.product);
  }

  getImageUrl(path?: string): string {
    if (!path) return 'assets/images/placeholder.png';
    return this.apiService.getImageUrl(path);
  }

  getCategoryName(cat: any): string {
    if (!cat) return '';
    return typeof cat === 'string' ? cat : cat.name || '';
  }

  getBrandName(brand: any): string {
    if (!brand) return '';
    return typeof brand === 'string' ? brand : brand.name || '';
  }
}
