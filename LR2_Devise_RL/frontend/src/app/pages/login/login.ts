import { Component, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { apiError } from '../../shared/helpers';

@Component({
  imports: [FormsModule],
  templateUrl: './login.html'
})
export class LoginPage {
  login = '';
  password = '';
  readonly error = signal('');
  readonly saving = signal(false);
  constructor(public auth: AuthService, private router: Router, private route: ActivatedRoute) {}

  submit(form: NgForm) {
    if (form.invalid || !this.login.trim() || this.saving()) return;
    this.error.set('');
    this.saving.set(true);
    this.auth.login(this.login.trim(), this.password).subscribe({
      next: () => {
        this.saving.set(false);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        void this.router.navigateByUrl(returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
          ? returnUrl : '/devices');
      },
      error: error => {
        this.error.set(error.status === 401 ? 'Неверный логин или пароль.' : apiError(error));
        this.saving.set(false);
      }
    });
  }
}
