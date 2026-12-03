import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { Icon } from './shared/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './app.html'
})
export class App {
  constructor(public auth: AuthService, private router: Router) {}
  logout() {
    this.auth.logout();
    void this.router.navigate(['/devices']);
  }
}
