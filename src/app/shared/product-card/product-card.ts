import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterModule } from '@angular/router';
import {
  ApiService,
  Product,
  discountPercent,
  isLimitedStock,
  originalListPrice
} from '../../core/api.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css'
})
export class ProductCardComponent implements OnChanges {
  @Input({ required: true }) product!: Product;
  @Input() isAdding = false;
  @Output() addToCart = new EventEmitter<Product>();
  @Output() quickView = new EventEmitter<Product>();

  imgLoaded = false;
  imgFailed = false;

  constructor(
    private readonly api: ApiService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['product']) {
      this.imgLoaded = false;
      this.imgFailed = false;
    }
  }

  get imageSrc(): string {
    if (this.imgFailed) {
      return 'assets/images/placeholder.svg';
    }
    return this.api.getImageUrl(this.product?.images?.[0] || '');
  }

  get oldPrice(): number | null {
    return this.product ? originalListPrice(this.product) : null;
  }

  get discount(): number {
    return this.product ? discountPercent(this.product) : 0;
  }

  get outOfStock(): boolean {
    return this.product ? isLimitedStock(this.product) : false;
  }

  get stockText(): string {
    if (this.outOfStock) return 'غير متوفر';
    const raw = this.product?.stockStatus || 'متوفر';
    return raw.includes('جاهز للشحن') ? 'متوفر' : raw;
  }

  get metaLabel(): string {
    if (!this.product) return '';
    const brand = typeof this.product.brand === 'object' && this.product.brand
      ? this.product.brand.name
      : '';
    if (brand) return brand;
    const cat = typeof this.product.category === 'object' && this.product.category
      ? this.product.category.name
      : '';
    return cat;
  }

  onImgLoad(): void {
    this.imgLoaded = true;
    this.cdr.markForCheck();
  }

  onImgError(): void {
    this.imgFailed = true;
    this.imgLoaded = true;
    this.cdr.markForCheck();
  }

  onQuickView(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.quickView.emit(this.product);
  }

  onAddToCart(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.outOfStock || this.isAdding) return;
    this.addToCart.emit(this.product);
  }
}
