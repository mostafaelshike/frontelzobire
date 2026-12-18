import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject, Subscription, catchError, map, switchMap, throwError, timer } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ApiService, Category, Product, discountPercent, isLimitedStock, originalListPrice } from '../../../../core/api.service';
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
  filteredProducts: Product[] = [];
  selectedCategory: Category | null = null;
  isLoading = true;
  isProductsLoading = false;
  isFiltersOpen = false;
  errorMessage = '';
  searchQuery = '';
  sortOrder = 'الأحدث';
  currentPage = 1;
  pageSize = 12;
  totalItems = 0;
  shimmerArr = [1, 2, 3, 4, 5, 6];
  private readonly searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;
  private categoriesRequest?: Subscription;
  private productsRequest?: Subscription;

  constructor(
    private readonly apiService: ApiService,
    private readonly notif: NotificationService,
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe((query) => {
      this.searchQuery = query;
      this.currentPage = 1;
      this.loadProductsPage();
    });
    this.loadInitialData();
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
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
        this.selectedCategory = null;
        this.isLoading = false;
        this.loadProductsPage();
      },
      error: (err) => {
        console.error('Categories load error:', err);
        this.errorMessage = 'تعذر تحميل الأقسام';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  private loadProductsPage(): void {
    this.productsRequest?.unsubscribe();
    this.isProductsLoading = true;
    this.errorMessage = '';
    this.changeDetector.markForCheck();

    const sort = this.sortOrder === 'الأقل سعرًا'
      ? 'price_asc'
      : this.sortOrder === 'الأعلى سعرًا'
        ? 'price_desc'
        : 'newest';
    const startedAt = Date.now();
    const request = this.apiService.getProductsPage({
      search: this.searchQuery.trim() || undefined,
      category: this.selectedCategory?._id,
      sort,
      page: this.currentPage,
      limit: this.pageSize
    });

    this.productsRequest = this.withMinimumLoadingTime(request, startedAt).subscribe({
      next: (response) => {
        this.products = response.products;
        this.filteredProducts = response.products;
        this.totalItems = response.total;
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

  private withMinimumLoadingTime<T>(request: Observable<T>, startedAt: number): Observable<T> {
    const remaining = Math.max(1000 - (Date.now() - startedAt), 0);
    return request.pipe(
      switchMap((response) => timer(remaining).pipe(map(() => response))),
      catchError((error) =>
        timer(remaining).pipe(switchMap(() => throwError(() => error)))
      )
    );
  }

  private triggerFilteredRequest(): void {
    this.currentPage = 1;
    this.loadProductsPage();
  }

  selectCategory(cat: Category): void {
    if (this.selectedCategory?._id === cat._id) return;
    this.selectedCategory = cat;
    this.triggerFilteredRequest();
  }

  selectAllCategories(): void {
    this.selectedCategory = null;
    this.triggerFilteredRequest();
  }

  toggleFilters(): void {
    this.isFiltersOpen = !this.isFiltersOpen;
  }

  closeFilters(): void {
    this.isFiltersOpen = false;
  }

  clearFilters(): void {
    this.selectedCategory = null;
    this.currentPage = 1;
    this.closeFilters();
    this.loadProductsPage();
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.searchSubject.next(query);
  }

  onSort(order: string): void {
    this.sortOrder = order;
    this.triggerFilteredRequest();
  }

  get paginatedProducts(): Product[] {
    return this.filteredProducts;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadProductsPage();
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
    this.loadProductsPage();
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

  addToCart(product: Product, event: Event): void {
    event.stopPropagation();
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً لإضافة منتجات للسلة');
      this.router.navigate(['/login']);
      return;
    }

    this.apiService.addToCart(product._id, 1).subscribe({
      next: () => {
        this.notif.success('✅ تمت إضافة المنتج للسلة بنجاح');
      },
      error: (err) => {
        this.notif.error(err.error?.message || 'تعذر إضافة المنتج للسلة');
      }
    });
  }

  goToProduct(productId: string): void {
    this.router.navigate(['/product', productId]);
  }

  getImageUrl(path?: string): string {
    if (!path) return 'assets/images/placeholder.png';
    return this.apiService.getImageUrl(path);
  }
}
