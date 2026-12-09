import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminAuthService } from '../services/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="login-shell">
      <form class="login-card" (ngSubmit)="submit()">
        <span class="eyebrow">SURPRISE STUDIO</span>
        <h1>Admin sign in</h1>
        <p>Sign in to manage birthday surprises.</p>
        <label for="admin-username">Admin email</label>
        <input id="admin-username" name="username" type="email" autocomplete="username" required
          [(ngModel)]="username" placeholder="admin@example.com" />
        <label for="admin-password">Password</label>
        <input id="admin-password" name="password" type="password" autocomplete="current-password" required
          [(ngModel)]="password" placeholder="Enter your password" />
        <p class="error" role="alert" *ngIf="errorMessage">{{ errorMessage }}</p>
        <button type="submit" [disabled]="loading">{{ loading ? 'Signing in…' : 'Sign in' }}</button>
      </form>
    </main>
  `,
  styles: [`
    .login-shell { min-height:100vh; display:grid; place-items:center; padding:24px; background:radial-gradient(circle at 20% 20%,#fff0f5,#f5e8ef 60%,#e8dce8); }
    .login-card { width:min(100%,390px); padding:32px; border:1px solid #e9dce5; border-radius:24px; background:#fff; box-shadow:0 20px 60px #39223818; }
    .eyebrow { color:#8f3c66; font-size:.72rem; font-weight:800; letter-spacing:.14em; }
    h1 { margin:12px 0 6px; color:#291b28; font-size:1.8rem; letter-spacing:-.04em; }
    p { margin:0 0 22px; color:#776873; font-size:.9rem; }
    label { display:block; margin:14px 0 6px; color:#493746; font-size:.8rem; font-weight:700; }
    input { box-sizing:border-box; width:100%; min-height:44px; padding:10px 12px; border:1px solid #e8dfe6; border-radius:10px; background:#fdfbfd; font:inherit; }
    input:focus { outline:2px solid #8f3c66; outline-offset:2px; }
    button { width:100%; min-height:46px; margin-top:22px; border:0; border-radius:11px; background:linear-gradient(135deg,#8f3c66,#71304f); color:white; font-weight:700; cursor:pointer; }
    button:disabled { opacity:.65; cursor:wait; }
    .error { margin:12px 0 0; color:#aa294b; font-size:.82rem; }
  `]
})
export class AdminLoginComponent {
  username = '';
  password = '';
  loading = false;
  errorMessage = '';

  constructor(private authService: AdminAuthService, private router: Router) {}

  async submit(): Promise<void> {
    if (this.loading) return;
    this.loading = true;
    this.errorMessage = '';
    try {
      await this.authService.signIn(this.username, this.password);
      await this.router.navigate(['/admin']);
    } catch (error) {
      const code = error && typeof error === 'object' && 'code' in error
        ? String(error.code)
        : '';
      this.errorMessage = code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password'
        ? 'Invalid username or password. Try again.'
        : 'Sign in failed. Check the Firebase Authentication account and try again.';
    } finally {
      this.loading = false;
    }
  }
}
