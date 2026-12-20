import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { ApiService, Brand, Category, Product, discountPercent } from '../../../../core/api.service';
import { AuthService } from '../../../../core/auth.service';
import { NotificationService } from '../../../../core/notification.service';

export interface ProductSection {
  eyebrow: string;
  title: string;
  subtitle: string;
  products: Product[];
}

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit, OnDestroy {
  products: Product[] = [];
  categories: Category[] = [];
  brands: Brand[] = [];
  featuredProducts: Product[] = [];
  productSections: ProductSection[] = [];

  shimmerArr = [1, 2, 3, 4, 5, 6, 7, 8];
  isLoading = true;
  errorMessage = '';

  quickViewProductId: string | null = null;
  addingProductId: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private readonly apiService: ApiService,
    private readonly auth: AuthService,
    private readonly notif: NotificationService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadHomeData();
  }

  loadHomeData(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.changeDetector.markForCheck();

    forkJoin({
      products: this.apiService.getAllProducts(),
      categories: this.apiService.getAllCategories(),
      brands: this.apiService.getAllBrands()
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.products = data.products || [];
          this.categories = data.categories || [];
          this.brands = data.brands || [];

          this.buildShowcases();
          this.isLoading = false;
          this.changeDetector.markForCheck();
        },
        error: (error) => {
          console.error('Error loading home data:', error);
          this.products = [];
          this.categories = [];
          this.brands = [];
          this.featuredProducts = [];
          this.productSections = [];
          this.errorMessage = 'تعذر تحميل بيانات الصفحة، يرجى إعادة المحاولة';
          this.isLoading = false;
          this.changeDetector.markForCheck();
        }
      });
  }

  private buildShowcases(): void {
    const discountedFirst = [...this.products].sort((a, b) => discountPercent(b) - discountPercent(a));
    this.featuredProducts = discountedFirst.slice(0, 8);

    const featuredIds = new Set(this.featuredProducts.map(p => p._id));
    const remaining = this.products.filter(p => !featuredIds.has(p._id));

    const sections: ProductSection[] = [];
    if (remaining.length > 0) {
      sections.push({
        eyebrow: 'تشكيلة مختارة',
        title: 'منتجات قد تعجبك أيضاً',
        subtitle: 'اختيارات أصلية متنوعة تناسب روتينك اليومي',
        products: remaining.slice(0, 8)
      });
    }
    if (remaining.length > 8) {
      sections.push({
        eyebrow: 'وصل حديثاً',
        title: 'إضافات جديدة للمتجر',
        subtitle: 'اكتشفي أحدث ما وصل إلى زُبير أونلاين',
        products: remaining.slice(8, 16)
      });
    }
    this.productSections = sections;
  }

  openQuickView(product: Product): void {
    this.quickViewProductId = product._id;
    this.changeDetector.markForCheck();
  }

  closeQuickView(): void {
    this.quickViewProductId = null;
    this.changeDetector.markForCheck();
  }

  addToCart(product: Product): void {
    if (!product?._id) return;

    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً لإضافة منتجات للسلة');
      this.router.navigate(['/login']);
      return;
    }

    this.addingProductId = product._id;
    this.changeDetector.markForCheck();

    this.apiService.addToCart(product._id, 1).subscribe({
      next: () => {
        this.addingProductId = null;
        this.notif.success(`تمت إضافة "${product.title}" للسلة`);
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.addingProductId = null;
        this.notif.error(error.error?.message || 'تعذر إضافة المنتج للسلة');
        this.changeDetector.markForCheck();
      }
    });
  }

  getImageUrl(path?: string): string {
    return this.apiService.getImageUrl(path || '');
  }

  onMediaError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith('placeholder.svg')) {
      img.src = 'assets/images/placeholder.svg';
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
