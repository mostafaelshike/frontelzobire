import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const isWhitespace = (control.value || '').toString().trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  };
}

export function phoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const val = (control.value || '').toString().trim().replace(/[\s()-]/g, '');
    const valid = /^01[0125]\d{8}$/.test(val) ||
      /^\+201[0125]\d{8}$/.test(val) ||
      /^201[0125]\d{8}$/.test(val);
    return valid ? null : { invalidPhone: true };
  };
}

export function passwordMatchValidator(passwordKey = 'password', confirmPasswordKey = 'confirmPassword'): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const password = group.get(passwordKey)?.value;
    const confirmPassword = group.get(confirmPasswordKey)?.value;
    if (!password || !confirmPassword) return null;
    return password === confirmPassword ? null : { passwordMismatch: true };
  };
}

export function positiveNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value === null || control.value === undefined || control.value === '') return null;
    const val = Number(control.value);
    return !isNaN(val) && val >= 0 ? null : { notPositive: true };
  };
}
