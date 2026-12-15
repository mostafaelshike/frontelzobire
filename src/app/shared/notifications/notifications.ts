import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { NotificationService, ToastNotification } from '../../core/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css',
})
export class NotificationsComponent implements OnInit, OnDestroy {
  toasts: ToastNotification[] = [];
  private sub!: Subscription;

  constructor(
    private readonly notif: NotificationService,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.sub = this.notif.toasts$.subscribe((toasts) => {
      this.toasts = toasts;
      this.changeDetector.markForCheck();
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  dismiss(id: number) {
    this.notif.dismiss(id);
  }

  trackById(_: number, t: ToastNotification) { return t.id; }
}
