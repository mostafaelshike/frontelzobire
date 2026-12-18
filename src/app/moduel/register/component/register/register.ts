import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/auth.service';
import { noWhitespaceValidator, phoneValidator, passwordMatchValidator } from '../../../../core/validators';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  registerForm: FormGroup;
  showPassword = false;
  showConfirmPassword = false;
  isSubmitting = false;
  registrationComplete = false;
  errorMessage = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {
    this.registerForm = this.fb.nonNullable.group({
      fullName: ['', [Validators.required, Validators.minLength(3), noWhitespaceValidator()]],
      email: ['', [Validators.required, Validators.email, noWhitespaceValidator()]],
      phone: ['', [Validators.required, phoneValidator(), noWhitespaceValidator()]],
      password: ['', [Validators.required, Validators.minLength(6), noWhitespaceValidator()]],
      confirmPassword: ['', [Validators.required, noWhitespaceValidator()]]
    }, { validators: passwordMatchValidator() });
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/profile']);
    }
  }

  toggleShowPassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleShowConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit(): void {
    this.errorMessage = '';
    if (!this.registerForm.valid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { fullName, email, phone, password } = this.registerForm.getRawValue();
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    let cleanPhone = phone.trim().replace(/[\s()-]/g, '');
    if (cleanPhone.startsWith('+20')) cleanPhone = `0${cleanPhone.slice(3)}`;
    if (cleanPhone.startsWith('20') && cleanPhone.length === 12) cleanPhone = `0${cleanPhone.slice(2)}`;
    const cleanPassword = password.trim();

    this.isSubmitting = true;

    this.authService.register(cleanName, cleanEmail, cleanPhone, cleanPassword).subscribe({
      next: () => {
        this.authService.login(cleanPhone, cleanPassword).subscribe({
          next: () => {
            this.isSubmitting = false;
            this.router.navigate(['/profile']);
          },
          error: (error) => {
            this.isSubmitting = false;
            this.registrationComplete = true;
            this.errorMessage = error.error?.message ||
              'تم إنشاء الحساب، لكن تعذر تسجيل الدخول تلقائيًا. يمكنك تسجيل الدخول من الرابط أسفل الصفحة.';
            this.changeDetector.markForCheck();
          }
        });
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'تعذر إنشاء الحساب';
        this.isSubmitting = false;
        this.changeDetector.markForCheck();
      }
    });
  }
}