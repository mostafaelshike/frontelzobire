import { ChangeDetectorRef, Component } from '@angular/core';
import { NotificationService } from '../../../../core/notification.service';

@Component({
  selector: 'app-stting',
  standalone: false,
  templateUrl: './stting.html',
  styleUrl: './stting.css',
})
export class Stting {
  name = '';
  phone = '';
  orderRef = '';
  topic = 'استفسار عن طلب';
  message = '';
  submitted = false;

  constructor(
    private readonly notif: NotificationService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  submitSupport(): void {
    if (!this.name.trim() || !this.phone.trim() || !this.message.trim()) {
      this.notif.warning('يرجى تعبئة الاسم ورقم الهاتف وتفاصيل الرسالة');
      return;
    }
    this.submitted = true;
    this.notif.success('تم استلام رسالتك، سيتواصل معك فريق الدعم في أقرب وقت');
    this.cdr.markForCheck();
  }

  resetSupport(): void {
    this.submitted = false;
    this.message = '';
    this.orderRef = '';
  }
}
