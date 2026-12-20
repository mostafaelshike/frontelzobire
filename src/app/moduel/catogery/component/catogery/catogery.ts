import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ApiService, Category, Product } from '../../../../core/api.service';
import { NotificationService } from '../../../../core/notification.service';
import { AuthService } from '../../../../core/auth.service';

@Component({
  selector: 'app-catogery',
  standalone: false,
  templateUrl: './catogery.html',
  styleUrl: './catogery.css',
})
export class Catogery implements OnInit, OnDestroy {
  categories: Category[] = [];
  products: Product[] = [];
  selectedCategory: Category | null = null;
  selectedCategoryId = '';

  isLoading = true;
  isProductsLoading = false;
  isFiltersOpen = false;
  errorMessage = '';

  quickViewProductId: string | null = null;
  addingProductId: string | null = null;

  searchQuery = '';
  sortOrder = 'الأحدث';
  currentPage = 1;
  pageSize = 12;
  totalItems = 0;
  shimmerArr = [1, 2, 3, 4, 5, 6];

  private readonly searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;
  private routeSubscription?: Subscription;
  private categoriesRequest?: Subscription;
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
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(350),
      distinctUntilChanged()
    ).subscribe((query) => {
      this.searchQuery = query;
      this.currentPage = 1;
      this.loadProductsPage();
    });

    this.routeSubscription = this.route.queryParams.subscribe((params) => {
      const catId = params['category'] || '';
      if (catId !== this.selectedCategoryId || !this.categories.length) {
        this.selectedCategoryId = catId;
        this.syncSelectedCategoryObj();
        this.currentPage = 1;
        this.loadProductsPage();
      }
    });

    this.loadInitialData();
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
    this.routeSubscription?.unsubscribe();
    this.categoriesRequest?.unsubscribe();
    this.productsRequest?.unsubscribe();
  }

  loadInitialData(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.categoriesRequest?.unsubscribe();

    this.categoriesRequest = this.apiService.getAllCategories().subscribe({
      next: (cats) => {
        this.categories = cats || [];
        this.syncSelectedCategoryObj();
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Categories load error:', err);
        this.errorMessage = 'تعذر تحميل الأقسام';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  private syncSelectedCategoryObj(): void {
    this.selectedCategory = this.selectedCategoryId
      ? this.categories.find(c => c._id === this.selectedCategoryId) || null
      : null;
  }

  loadProductsPage(): void {
    this.productsRequest?.unsubscribe();
    this.isProductsLoading = true;
    this.errorMessage = '';
    this.changeDetector.markForCheck();

    const sort = this.sortOrder === 'الأقل سعرًا'
      ? 'price_asc'
      : this.sortOrder === 'الأعلى سعرًا'
        ? 'price_desc'
        : 'newest';

    this.productsRequest = this.apiService.getProductsPage({
      search: this.searchQuery.trim() || undefined,
      category: this.selectedCategoryId || undefined,
      sort,
      page: this.currentPage,
      limit: this.pageSize
    }).subscribe({
      next: (response) => {
        this.products = response.products || [];
        this.totalItems = response.total ?? this.products.length;
        this.isProductsLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Products load error:', err);
        this.errorMessage = 'تعذر تحميل المنتجات';
        this.notif.error(err.error?.message || 'تعذر تحميل المنتجات');
        this.isProductsLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  selectCategory(cat: Category): void {
    if (this.selectedCategoryId === cat._id) {
      this.closeFilters();
      return;
    }
    this.selectedCategoryId = cat._id;
    this.selectedCategory = cat;
    this.currentPage = 1;
    this.closeFilters();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: cat._id },
      replaceUrl: true
    });
    this.loadProductsPage();
  }

  selectAllCategories(): void {
    this.selectedCategoryId = '';
    this.selectedCategory = null;
    this.currentPage = 1;
    this.closeFilters();
    if (this.route.snapshot.queryParams['category']) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { category: null },
        replaceUrl: true
      });
    }
    this.loadProductsPage();
  }

  toggleFilters(): void {
    this.isFiltersOpen = !this.isFiltersOpen;
  }

  closeFilters(): void {
    this.isFiltersOpen = false;
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectAllCategories();
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.searchSubject.next(query);
  }

  onSort(order: string): void {
    this.sortOrder = order;
    this.currentPage = 1;
    this.loadProductsPage();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadProductsPage();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
    this.loadProductsPage();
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

  getImageUrl(path?: string): string {
    return this.apiService.getImageUrl(path || '');
  }

  onCatImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith('placeholder.svg')) {
      img.src = 'assets/images/placeholder.svg';
    }
  }
}
