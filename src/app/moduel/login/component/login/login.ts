import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/auth.service';
import { noWhitespaceValidator, phoneValidator } from '../../../../core/validators';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  loginForm: FormGroup;
  showPassword = false;
  isSubmitting = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.nonNullable.group({
      phone: ['', [Validators.required, phoneValidator(), noWhitespaceValidator()]],
      password: ['', [Validators.required, Validators.minLength(6), noWhitespaceValidator()]]
    });
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/profile']);
    }
  }

  toggleShowPassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (!this.loginForm.valid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const { phone, password } = this.loginForm.getRawValue();

    this.authService.login(phone.trim(), password.trim()).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/profile']);
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Login failed:', error);
        this.changeDetector.markForCheck();
      }
    });
  }
}