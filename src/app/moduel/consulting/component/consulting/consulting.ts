import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService, Category } from '../../../../core/api.service';
import { NotificationService } from '../../../../core/notification.service';

@Component({
  selector: 'app-consulting',
  standalone: false,
  templateUrl: './consulting.html',
  styleUrl: './consulting.css',
})
export class Consulting implements OnInit {
  categories: Category[] = [];
  selectedConcern = 'العناية بالبشرة';
  skinType = 'مختلطة';
  customerName = '';
  customerPhone = '';
  notes = '';
  submitted = false;

  constructor(
    private readonly api: ApiService,
    private readonly notif: NotificationService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.api.getCategories().subscribe({
      next: (cats) => {
        this.categories = (cats || []).slice(0, 4);
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  selectPackage(concern: string): void {
    this.selectedConcern = concern;
    if (typeof document !== 'undefined') {
      document.getElementById('consultation-start')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  submitConsultation(): void {
    if (!this.customerName.trim() || !this.customerPhone.trim()) {
      this.notif.warning('يرجى إدخال الاسم ورقم الهاتف للتواصل معك');
      return;
    }
    this.submitted = true;
    this.notif.success('تم تسجيل طلب الاستشارة بنجاح، سيتواصل معك فريقنا قريباً');
    this.cdr.markForCheck();
  }

  resetForm(): void {
    this.submitted = false;
    this.notes = '';
  }
}
