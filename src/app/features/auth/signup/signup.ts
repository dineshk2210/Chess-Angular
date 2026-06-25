import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './signup.html',
  styleUrl: './signup.scss'
})
export class Signup {

  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  error = '';
  success = '';
  loading = false;

  readonly signupForm = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  });

  signup(): void {

    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.error = '';
    this.success = '';

    const value = this.signupForm.getRawValue();

    const username = value.username.trim();
    const email = value.email.trim().toLowerCase();
    const password = value.password.trim();
    const confirmPassword = value.confirmPassword.trim();

    if (password !== confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.auth
      .signup({
        username,
        email,
        password,
      })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.success = 'Account created. Please log in.';
          setTimeout(() => void this.router.navigateByUrl('/login'), 650);
        },
        error: (error) => {
          this.error = error?.error?.message ?? 'Unable to create account.';
        },
      });
  }

  signupWithGoogle(): void {
    console.log('Google Signup');
  }

}
