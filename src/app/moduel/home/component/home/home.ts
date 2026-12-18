import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { ApiService, Product, discountPercent, isLimitedStock, originalListPrice } from '../../../../core/api.service';
import { AuthService } from '../../../../core/auth.service';
import { NotificationService } from '../../../../core/notification.service';

export interface ProductSection {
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
  categories: any[] = [];
  brands: any[] = [];
  featuredProducts: Product[] = [];
  shimmerArr = [1, 2, 3, 4, 5, 6];
  errorMessage = '';

  productSections: ProductSection[] = [];

  isLoading = true;

  private loadingStartTime = 0;
  private destroy$ = new Subject<void>();

  constructor(
    private readonly apiService: ApiService,
    private readonly auth: AuthService,
    private readonly notif: NotificationService,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadHomeData();
  }



  loadHomeData(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.loadingStartTime = Date.now();

    forkJoin({
      products: this.apiService.getProducts(),
      categories: this.apiService.getCategories(),
      brands: this.apiService.getBrands()
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: any) => {

          const productsResponse = data.products;
          this.products = Array.isArray(productsResponse)
            ? productsResponse
            : productsResponse?.products || productsResponse?.data || [];
          this.categories = data.categories || [];
          this.brands = data.brands || [];
          this.featuredProducts = this.products.slice(0, 8);

          this.updateProductSections();

          this.finishLoading();
        },

        error: (error) => {
          console.error('Error loading home data:', error);

          this.products = [];
          this.categories = [];
          this.brands = [];
          this.featuredProducts = [];
          this.errorMessage = 'تعذر تحميل بيانات الصفحة';

          this.updateProductSections();

          this.finishLoading();
        }
      });
  }



  private finishLoading(): void {

    const elapsedTime = Date.now() - this.loadingStartTime;

    const remainingTime = Math.max(
      1000 - elapsedTime,
      0
    );

    setTimeout(() => {
      this.isLoading = false;
      this.changeDetector.markForCheck();
    }, remainingTime);
  }



  private updateProductSections(): void {

    const latestProducts = this.products.slice(0, 8);

    const handpickedProducts = this.products.slice(8, 16);

    const restockedProducts = this.products.slice(16, 24);

    this.productSections = [
      {
        title: 'أحدث المنتجات',
        subtitle: 'اكتشف أحدث المنتجات المضافة حديثًا',
        products: latestProducts
      },
      {
        title: 'منتجات مختارة',
        subtitle: 'مجموعة مختارة بعناية لك',
        products: handpickedProducts
      },
      {
        title: 'وصل حديثًا',
        subtitle: 'منتجات متوفرة الآن',
        products: restockedProducts
      }
    ].filter(section => section.products.length > 0);
  }



  addToCart(productId: string): void {
    if (!productId) {
      return;
    }

    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً لإضافة منتجات للسلة');
      return;
    }

    this.apiService.addToCart(productId).subscribe({
      next: () => this.notif.success('تمت إضافة المنتج للسلة بنجاح'),
      error: (error) => this.notif.error(error.error?.message || 'تعذر إضافة المنتج للسلة')
    });
  }



  listPrice(product: Product): number | null {
    return originalListPrice(product);
  }

  discountOf(product: Product): number {
    return discountPercent(product);
  }

  isLimited(product: Product): boolean {
    return isLimitedStock(product);
  }

  stockLabel(product: Product): string {
    const status = product.stockStatus || 'متوفر';
    return status.includes('جاهز للشحن') ? 'متوفر' : status;
  }

  getImageUrl(path?: string): string {
    return this.apiService.getImageUrl(path || '');
  }



  ngOnDestroy(): void {

    this.destroy$.next();
    this.destroy$.complete();

  }
}