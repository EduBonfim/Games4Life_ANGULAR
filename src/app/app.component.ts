import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'Games4Life';
  isLoggedIn = false;
  isAdmin = false;
  isCliente = false;
  currentUserName: string | null = null;
  menuOpen = false;
  needsAddress = false;
  showAddressTip = false;

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.updateAuthStatus();
    this.router.events.subscribe(ev => {
      if (ev instanceof NavigationEnd) {
        this.updateAuthStatus();
      }
    });
  }

  updateAuthStatus(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.isAdmin = this.authService.isAdmin();
    this.isCliente = this.authService.isCliente();
    const raw = localStorage.getItem('currentUser');
    const user = raw ? JSON.parse(raw) : null;
    this.currentUserName = user ? (user.name || null) : null;
    const addrs = Array.isArray(user?.addresses) ? user.addresses : [];
    this.needsAddress = !!(this.isLoggedIn && this.isCliente && (!addrs || addrs.length === 0));
    this.showAddressTip = false;
  }

  logout(): void {
    this.authService.logout();
    this.updateAuthStatus();
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  toggleAddressTip(): void {
    this.showAddressTip = !this.showAddressTip;
  }
}