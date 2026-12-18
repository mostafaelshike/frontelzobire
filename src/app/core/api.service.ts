import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, map, of, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Category {
  _id: string;
  name: string;
  image: string;
  createdAt?: string;
}

export interface Brand {
  _id: string;
  name: string;
  image: string;
  productsCount?: number;
  createdAt?: string;
}

export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  stockStatus: string;
  category: Category | string;
  brand: Brand | string;
  features?: {
    isOriginal: boolean;
    returnPolicy: string;
    warranty: string;
  };
  originalPrice?: number;
  compareAtPrice?: number;
  createdAt?: string;
}

export function originalListPrice(product: Product): number | null {
  const original = Number(product.originalPrice ?? product.compareAtPrice ?? 0);
  if (!original || original <= product.price) {
    return null;
  }
  return original;
}

export function discountPercent(product: Product): number {
  const original = originalListPrice(product);
  if (!original) {
    return 0;
  }
  return Math.round((1 - product.price / original) * 100);
}

export function isLimitedStock(product: Product): boolean {
  const status = (product.stockStatus || '').toLowerCase();
  return status.includes('غير') || status.includes('نفد') || status.includes('out');
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartResponse {
  items: CartItem[];
  totalAmount: number;
}

export interface ShippingAddress {
  city: string;
  street: string;
  details: string;
  phone: string;
}

export interface Order {
  _id: string;
  user: string;
  items: { product: Product; quantity: number }[];
  totalAmount: number;
  status: string;
  shippingAddress?: ShippingAddress;
  paymentMethod?: string;
  createdAt: string;
}

export interface ProductQueryParams {
  search?: string;
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
  sort?: string;
  page?: number;
  limit?: number;
}

interface PaginatedResponse<T> {
  data?: T[];
  products?: T[];
  hasMore?: boolean;
}

export interface PageResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
  hasMore: boolean;
}

export interface ProductPageResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  pages: number;
  hasMore: boolean;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly cartUpdatedSubject = new Subject<void>();
  readonly cartUpdated$ = this.cartUpdatedSubject.asObservable();
  private readonly runtimeHost =
    typeof window === 'undefined' ? 'localhost' : window.location.hostname;
  readonly baseUrl = this.resolveLocalUrl(environment.apiUrl);
  readonly uploadsUrl = this.resolveLocalUrl(environment.uploadsUrl);
  private readonly apiHostname = new URL(this.baseUrl).hostname;

  constructor(private readonly http: HttpClient) {}

  private resolveLocalUrl(url: string): string {
    const parsedUrl = new URL(url);
    if (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1') {
      parsedUrl.hostname = this.runtimeHost;
    }
    return parsedUrl.toString().replace(/\/$/, '');
  }

  getProducts(params?: ProductQueryParams): Observable<Product[] | PaginatedResponse<Product>> {
    let httpParams: any = {};
    if (params) {
      if (params.search || params.q) httpParams.search = params.search || params.q;
      if (params.category) httpParams.category = params.category;
      if (params.brand) httpParams.brand = params.brand;
      if (params.minPrice !== undefined && params.minPrice !== '') httpParams.minPrice = params.minPrice;
      if (params.maxPrice !== undefined && params.maxPrice !== '') httpParams.maxPrice = params.maxPrice;
      if (params.sort) httpParams.sort = params.sort;
      if (params.page) httpParams.page = params.page;
      if (params.limit) httpParams.limit = params.limit;
    }
    return this.http.get<Product[] | PaginatedResponse<Product>>(`${this.baseUrl}/products`, { params: httpParams });
  }

  getProductsPage(params: ProductQueryParams): Observable<ProductPageResponse> {
    let httpParams: any = {};
    if (params.search || params.q) httpParams.search = params.search || params.q;
    if (params.category) httpParams.category = params.category;
    if (params.brand) httpParams.brand = params.brand;
    if (params.minPrice !== undefined && params.minPrice !== '') httpParams.minPrice = params.minPrice;
    if (params.maxPrice !== undefined && params.maxPrice !== '') httpParams.maxPrice = params.maxPrice;
    if (params.sort) httpParams.sort = params.sort;
    if (params.page) httpParams.page = params.page;
    if (params.limit) httpParams.limit = params.limit;

    return this.http.get<ProductPageResponse>(`${this.baseUrl}/products`, { params: httpParams });
  }

  getAllProducts(params?: ProductQueryParams): Observable<Product[]> {
    return this.getAllPages((page, limit) => this.getProducts({ ...params, page, limit }));
  }

  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
  }

  getFavorites(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/users/favorites`);
  }

  toggleFavorite(productId: string): Observable<{ message: string; added: boolean; favorites: Product[] }> {
    return this.http.post<{ message: string; added: boolean; favorites: Product[] }>(`${this.baseUrl}/users/favorites/${productId}`, {});
  }

  removeFavorite(productId: string): Observable<{ message: string; favorites: Product[] }> {
    return this.http.delete<{ message: string; favorites: Product[] }>(`${this.baseUrl}/users/favorites/${productId}`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`);
  }

  getAllCategories(): Observable<Category[]> {
    return this.getAllPages((page, limit) =>
      this.http.get<Category[]>(`${this.baseUrl}/categories`, { params: { page, limit } })
    );
  }

  getBrands(): Observable<Brand[]> {
    return this.http.get<Brand[]>(`${this.baseUrl}/brands`);
  }

  getAllBrands(): Observable<Brand[]> {
    return this.getAllPages((page, limit) =>
      this.http.get<Brand[]>(`${this.baseUrl}/brands`, { params: { page, limit } })
    );
  }

  getBrandsPage(page: number, limit: number): Observable<PageResponse<Brand>> {
    return this.http.get<PageResponse<Brand>>(`${this.baseUrl}/brands`, {
      params: { page, limit }
    });
  }

  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(`${this.baseUrl}/cart`);
  }

  addToCart(productId: string, quantity: number = 1): Observable<any> {
    return this.http.post(`${this.baseUrl}/cart`, { productId, quantity }).pipe(
      tap(() => this.cartUpdatedSubject.next())
    );
  }

  removeFromCart(productId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/cart/${productId}`).pipe(
      tap(() => this.cartUpdatedSubject.next())
    );
  }

  getMyOrders(params?: { page?: number; limit?: number }): Observable<Order[]> {
    return this.http.get<any[]>(`${this.baseUrl}/orders/my-orders`, { params: params || {} }).pipe(
      map((orders) => orders.map((order) => ({
        ...order,
        items: order.items || order.orderItems || [],
        totalAmount: order.totalAmount ?? order.totalOrderPrice ?? 0
      })))
    );
  }

  getAllMyOrders(): Observable<Order[]> {
    return this.getAllPages((page, limit) => this.getMyOrders({ page, limit }));
  }

  createOrder(shippingAddress: ShippingAddress, paymentMethod = 'CashOnDelivery'): Observable<any> {
    return this.http.post(`${this.baseUrl}/orders`, { shippingAddress, paymentMethod }).pipe(
      tap(() => this.cartUpdatedSubject.next())
    );
  }

  getImageUrl(path: string): string {
    if (!path) return 'assets/images/placeholder.png';
    if (path.startsWith('http')) {
      const imageUrl = new URL(path);
      if (imageUrl.hostname === 'localhost' || imageUrl.hostname === '127.0.0.1') {
        imageUrl.hostname = this.apiHostname;
        imageUrl.port = '';
        imageUrl.protocol = 'https:';
      }
      return imageUrl.toString();
    }
    return `${this.uploadsUrl}/${path}`;
  }

  private getAllPages<T>(
    loadPage: (page: number, limit: number) => Observable<T[] | PaginatedResponse<T>>,
    page = 1,
    accumulated: T[] = []
  ): Observable<T[]> {
    const limit = 100;
    return loadPage(page, limit).pipe(
      switchMap((response) => {
        const items = Array.isArray(response) ? response : response.data ?? response.products;
        if (!Array.isArray(items)) {
          throw new Error('Invalid paginated API response');
        }
        const allItems = [...accumulated, ...items];
        const hasMore = Array.isArray(response)
          ? items.length >= limit
          : response.hasMore ?? items.length >= limit;
        return !hasMore
          ? of(allItems)
          : this.getAllPages(loadPage, page + 1, allItems);
      })
    );
  }
}
