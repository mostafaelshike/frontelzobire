import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { AuthService } from '../../../../core/auth.service';
import { NotificationService } from '../../../../core/notification.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: false,
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  user: { _id: string; name: string; email: string; phone: string } | null = null;
  isLoading = true;
  errorMessage = '';
  showLogoutConfirmation = false;

  constructor(
    private readonly auth: AuthService,
    private readonly notif: NotificationService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.notif.warning('يرجى تسجيل الدخول أولاً');
      this.router.navigate(['/login']);
      return;
    }
    this.user = this.auth.getCurrentUser();
    this.loadProfile();
  }

  private loadProfile(): void {
    this.isLoading = !this.user;
    this.errorMessage = '';
    this.auth.getProfile().subscribe({
      next: (res) => {
        this.user = res.user;
        this.isLoading = false;
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('authUser', JSON.stringify(res.user));
        }
        this.notif.success('مرحباً ' + res.user.name + ' 👋');
        this.changeDetector.markForCheck();
      },
      error: () => {

        this.user = this.auth.getCurrentUser();
        this.isLoading = false;
        if (!this.user) {
          this.errorMessage = 'تعذر تحميل بيانات المستخدم';
          this.notif.error('تعذر تحميل الملف الشخصي');
        }
        this.changeDetector.markForCheck();
      }
    });
  }

  logout(): void {
    this.showLogoutConfirmation = true;
  }

  cancelLogout(): void {
    this.showLogoutConfirmation = false;
  }

  confirmLogout(): void {
    this.showLogoutConfirmation = false;
    this.auth.logout();
    this.notif.info('تم تسجيل الخروج بنجاح 👋');
    this.router.navigate(['/']);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showLogoutConfirmation) {
      this.cancelLogout();
    }
  }

  getInitials(name: string): string {
    if (!name) return '؟';
    const parts = name.trim().split(' ');
    return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2);
  }
}
