import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService, Order } from '../../../../core/api.service';
import { NotificationService } from '../../../../core/notification.service';
import { AuthService } from '../../../../core/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-orders',
  standalone: false,
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders implements OnInit {
  orders: Order[] = [];
  currentPage = 1;
  pageSize = 12;
  isLoading = true;
  errorMessage = '';

  shimmerItems = Array(3);

  constructor(
    private readonly api: ApiService,
    private readonly notif: NotificationService,
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً');
      this.router.navigate(['/login']);
      return;
    }
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.changeDetector.markForCheck();

    this.api.getAllMyOrders().subscribe({
      next: (orders) => {
        this.orders = orders || [];
        this.currentPage = 1;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Orders load error:', err);
        this.errorMessage = 'تعذر تحميل الطلبات من الخادم';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  get paginatedOrders(): Order[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.orders.slice(start, start + this.pageSize);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
  }

  getImageUrl(path?: string): string {
    return this.api.getImageUrl(path || '');
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith('placeholder.svg')) {
      img.src = 'assets/images/placeholder.svg';
    }
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      pending: 'قيد الانتظار',
      processing: 'قيد المعالجة',
      shipped: 'تم الشحن',
      delivered: 'تم التوصيل',
      cancelled: 'ملغي',
    };
    return map[status] || status;
  }

  getStatusClass(status: string): string {
    return `status--${status}`;
  }
}
