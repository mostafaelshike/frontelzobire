
import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subject, Subscription, catchError, map, switchMap, throwError, timer } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import {
  ApiService,
  Product,
  Category,
  Brand,
  discountPercent,
  isLimitedStock,
  originalListPrice
} from '../../../../core/api.service';

import { NotificationService } from '../../../../core/notification.service';
import { AuthService } from '../../../../core/auth.service';

@Component({
  selector: 'app-products',
  standalone: false,
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit, OnDestroy {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: Category[] = [];
  brands: Brand[] = [];

  isLoading = true;
  isCategoriesLoading = true;
  isBrandsLoading = true;
  isFiltersOpen = false;
  errorMessage = '';
  modalProductId: string | null = null;

  searchQuery = '';
  selectedCategory = '';
  selectedBrand = '';
  currentSort = 'الأحدث';
  currentPage = 1;
  pageSize = 12;
  totalItems = 0;
  shimmerArr = [1, 2, 3, 4, 5, 6];

  private searchSubject = new Subject<string>();
  private subs: Subscription[] = [];
  private productsRequest?: Subscription;

  constructor(
    private readonly apiService: ApiService,
    private readonly notif: NotificationService,
    private readonly auth: AuthService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const searchSub = this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe((query) => {
      this.searchQuery = query;
      this.currentPage = 1;
      this.loadProductsFromBackend();
    });
    this.subs.push(searchSub);

    const routeSub = this.route.queryParams.subscribe(params => {
      this.searchQuery = params['q'] || '';
      this.selectedCategory = params['category'] || '';
      this.selectedBrand = params['brand'] || '';
      this.loadProductsFromBackend();
    });
    this.subs.push(routeSub);

    const productRouteSub = this.route.paramMap.subscribe(params => {
      this.modalProductId = params.get('id');
    });
    this.subs.push(productRouteSub);

    this.loadCategoriesAndBrands();
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    this.productsRequest?.unsubscribe();
  }

  loadProductsFromBackend(): void {
    this.productsRequest?.unsubscribe();
    this.isLoading = true;
    this.errorMessage = '';
    this.changeDetector.markForCheck();

    const sort = this.currentSort === 'الأقل سعرًا'
      ? 'price_asc'
      : this.currentSort === 'الأعلى سعرًا'
        ? 'price_desc'
        : 'newest';
    const requestStartedAt = Date.now();
    const response$ = this.apiService.getProductsPage({
      search: this.searchQuery.trim() || undefined,
      category: this.selectedCategory || undefined,
      brand: this.selectedBrand || undefined,
      sort,
      page: this.currentPage,
      limit: this.pageSize
    });

    this.productsRequest = this.withMinimumLoadingTime(response$, requestStartedAt).subscribe({
      next: (response) => {
        this.products = response.products;
        this.filteredProducts = response.products;
        this.totalItems = response.total;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'تعذر تحميل المنتجات من الخادم';
        this.notif.error(err.error?.message || 'تعذر تحميل المنتجات');
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  private withMinimumLoadingTime<T>(request: Observable<T>, startedAt: number): Observable<T> {
    const remaining = Math.max(1000 - (Date.now() - startedAt), 0);
    return request.pipe(
      switchMap((response) => timer(remaining).pipe(map(() => response))),
      catchError((error) =>
        timer(remaining).pipe(switchMap(() => throwError(() => error)))
      )
    );
  }

  private loadCategoriesAndBrands(): void {
    this.isCategoriesLoading = true;
    this.isBrandsLoading = true;

    this.apiService.getAllCategories().subscribe({
      next: (cats) => {
        this.categories = cats || [];
        this.isCategoriesLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Categories load error:', err);
        this.isCategoriesLoading = false;
        this.notif.error('تعذر تحميل الأقسام');
        this.changeDetector.markForCheck();
      }
    });

    this.apiService.getAllBrands().subscribe({
      next: (brands) => {
        this.brands = brands || [];
        this.isBrandsLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Brands load error:', err);
        this.isBrandsLoading = false;
        this.notif.error('تعذر تحميل الماركات');
        this.changeDetector.markForCheck();
      }
    });
  }

  get paginatedProducts(): Product[] {
    return this.filteredProducts;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadProductsFromBackend();
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
    this.loadProductsFromBackend();
  }

  closeProductModal(): void {
    this.router.navigate(['/product'], { queryParamsHandling: 'preserve' });
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.searchSubject.next(query);
  }

  filterByCategory(categoryId: string): void {
    this.selectedCategory = this.selectedCategory === categoryId ? '' : categoryId;
    this.currentPage = 1;
    this.loadProductsFromBackend();
  }

  filterByBrand(brandId: string): void {
    this.selectedBrand = this.selectedBrand === brandId ? '' : brandId;
    this.currentPage = 1;
    this.loadProductsFromBackend();
  }

  onSort(order: string): void {
    this.currentSort = order;
    this.currentPage = 1;
    this.loadProductsFromBackend();
  }

  toggleFilters(): void {
    this.isFiltersOpen = !this.isFiltersOpen;
  }

  closeFilters(): void {
    this.isFiltersOpen = false;
  }

  clearFilters(): void {
    const hasUrlFilters = !!(
      this.route.snapshot.queryParams['category'] ||
      this.route.snapshot.queryParams['brand']
    );

    this.selectedCategory = '';
    this.selectedBrand = '';
    this.currentPage = 1;
    this.closeFilters();

    if (hasUrlFilters) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: {
          category: null,
          brand: null,
          q: this.searchQuery || null
        },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
      return;
    }

    this.loadProductsFromBackend();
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

  addToCart(productId: string): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً لإضافة منتجات للسلة');
      this.router.navigate(['/login']);
      return;
    }

    this.apiService.addToCart(productId, 1).subscribe({
      next: () => {
        this.notif.success('✅ تمت إضافة المنتج للسلة بنجاح');
      },
      error: (err) => {
        this.notif.error(err.error?.message || 'تعذر إضافة المنتج للسلة');
      }
    });
  }

  getImageUrl(path: string): string {
    return this.apiService.getImageUrl(path);
  }

  getCategoryName(category: any): string {
    if (!category) return '';
    if (typeof category === 'string') return category;
    return category.name || '';
  }
}
