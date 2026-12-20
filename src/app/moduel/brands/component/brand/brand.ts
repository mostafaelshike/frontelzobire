import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ApiService, Brand } from '../../../../core/api.service';

@Component({
  selector: 'app-brand',
  standalone: false,
  templateUrl: './brand.html',
  styleUrl: './brand.css',
})
export class BrandComponent implements OnInit, OnDestroy {
  brands: Brand[] = [];
  currentPage = 1;
  pageSize = 12;
  totalItems = 0;
  isLoading = true;
  errorMessage = '';
  private brandsRequest?: Subscription;

  constructor(
    private readonly apiService: ApiService,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBrands();
  }

  loadBrands(): void {
    this.brandsRequest?.unsubscribe();
    this.isLoading = true;
    this.errorMessage = '';
    this.changeDetector.markForCheck();

    this.brandsRequest = this.apiService.getBrandsPage(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        this.brands = response.data || [];
        this.totalItems = response.total;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (err) => {
        console.error('Brands load error:', err);
        this.errorMessage = 'تعذر تحميل قائمة الماركات';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  ngOnDestroy(): void {
    this.brandsRequest?.unsubscribe();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadBrands();
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
    this.loadBrands();
  }

  getImageUrl(path?: string): string {
    return this.apiService.getImageUrl(path || '');
  }

  onBrandImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith('placeholder.svg')) {
      img.src = 'assets/images/placeholder.svg';
    }
  }
}
