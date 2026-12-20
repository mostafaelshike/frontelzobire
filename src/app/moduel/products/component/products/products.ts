import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { ApiService, Brand, Category, Product } from '../../../../core/api.service';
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
  categories: Category[] = [];
  brands: Brand[] = [];

  isLoading = true;
  isCategoriesLoading = true;
  isBrandsLoading = true;
  isFiltersOpen = false;
  errorMessage = '';

  quickViewProductId: string | null = null;
  addingProductId: string | null = null;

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
      debounceTime(350),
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
      this.currentPage = 1;
      this.loadProductsFromBackend();
    });
    this.subs.push(routeSub);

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

    this.productsRequest = this.apiService.getProductsPage({
      search: this.searchQuery.trim() || undefined,
      category: this.selectedCategory || undefined,
      brand: this.selectedBrand || undefined,
      sort,
      page: this.currentPage,
      limit: this.pageSize
    }).subscribe({
      next: (response) => {
        this.products = response.products || [];
        this.totalItems = response.total ?? this.products.length;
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

  private loadCategoriesAndBrands(): void {
    this.isCategoriesLoading = true;
    this.isBrandsLoading = true;

    this.apiService.getAllCategories().subscribe({
      next: (cats) => {
        this.categories = cats || [];
        this.isCategoriesLoading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.isCategoriesLoading = false;
        this.changeDetector.markForCheck();
      }
    });

    this.apiService.getAllBrands().subscribe({
      next: (brands) => {
        this.brands = brands || [];
        this.isBrandsLoading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.isBrandsLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  get selectedCategoryName(): string {
    return this.categories.find(c => c._id === this.selectedCategory)?.name || '';
  }

  get selectedBrandName(): string {
    return this.brands.find(b => b._id === this.selectedBrand)?.name || '';
  }

  get hasActiveFilters(): boolean {
    return !!(this.selectedCategory || this.selectedBrand || this.searchQuery.trim());
  }

  get activeFilterCount(): number {
    return (this.selectedCategory ? 1 : 0) + (this.selectedBrand ? 1 : 0);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadProductsFromBackend();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
    this.loadProductsFromBackend();
  }

  openQuickView(product: Product): void {
    this.quickViewProductId = product._id;
    this.changeDetector.markForCheck();
  }

  closeQuickView(): void {
    this.quickViewProductId = null;
    this.changeDetector.markForCheck();
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.searchSubject.next(query);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.currentPage = 1;
    if (this.route.snapshot.queryParams['q']) {
      this.syncQueryParams();
      return;
    }
    this.loadProductsFromBackend();
  }

  filterByCategory(categoryId: string): void {
    this.selectedCategory = this.selectedCategory === categoryId ? '' : categoryId;
    this.currentPage = 1;
    this.syncQueryParams();
  }

  filterByBrand(brandId: string): void {
    this.selectedBrand = this.selectedBrand === brandId ? '' : brandId;
    this.currentPage = 1;
    this.syncQueryParams();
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
    this.selectedCategory = '';
    this.selectedBrand = '';
    this.searchQuery = '';
    this.currentPage = 1;
    this.closeFilters();
    this.syncQueryParams();
  }

  private syncQueryParams(): void {
    const queryParams: Record<string, string | null> = {
      category: this.selectedCategory || null,
      brand: this.selectedBrand || null,
      q: this.searchQuery.trim() || null
    };
    const hadUrlParams =
      !!this.route.snapshot.queryParams['category'] ||
      !!this.route.snapshot.queryParams['brand'] ||
      !!this.route.snapshot.queryParams['q'];

    if (hadUrlParams || this.selectedCategory || this.selectedBrand) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams,
        replaceUrl: true
      });
      return;
    }
    this.loadProductsFromBackend();
  }

  addToCart(product: Product): void {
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
      error: (err) => {
        this.addingProductId = null;
        this.notif.error(err.error?.message || 'تعذر إضافة المنتج للسلة');
        this.changeDetector.markForCheck();
      }
    });
  }
}
