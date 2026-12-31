import { AfterViewInit, Component, effect, ElementRef, inject, OnDestroy, signal, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { BakeryService } from './services/bakery.service';
import { SmoothScrollService } from './services/smooth-scroll.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div #progressBar class="scroll-progress" aria-hidden="true"></div>

    <div class="top-strip">
      <span class="dot" aria-hidden="true"></span>
      <span>Baked fresh to order · Maida &amp; Ragi options · Egg &amp; Eggless available · Order via WhatsApp</span>
    </div>

    <header #siteHeader class="site-header">
      <nav class="navbar">
        <a class="brand" routerLink="/" aria-label="VS Backings home">
          <span class="brand-mark">VS</span>
          <span class="brand-copy">
            <strong>VS Backings</strong>
            <small>Artisan Home Bakery</small>
          </span>
        </a>
        <div class="nav-links">
          <a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Menu</a>
          <a class="nav-link hide-mobile" routerLink="/" fragment="story">Our Story</a>
          <a class="nav-link" routerLink="/admin" routerLinkActive="active">Admin</a>
          <a
            class="cart-link"
            routerLink="/cart"
            [class.has-items]="service.cartCount() > 0"
            [class.bump]="cartBump()"
            aria-label="Open cart"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 7H6M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm8 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/>
            </svg>
            <span>Tray</span>
            <b>{{ service.cartCount() }}</b>
          </a>
        </div>
      </nav>
    </header>

    <main>
      <router-outlet />
    </main>

    <footer class="site-footer">
      <div class="shell">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand" routerLink="/">
              <span class="brand-mark">VS</span>
              <span class="brand-copy">
                <strong>VS Backings</strong>
                <small>Baked with love</small>
              </span>
            </a>
            <p>Small-batch brownies, tea cakes, cupcakes, and cookies crafted in our home kitchen with wholesome ingredients and zero shortcuts.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><a routerLink="/" fragment="menu">Full Menu</a></li>
              <li><a routerLink="/" fragment="categories">Categories</a></li>
              <li><a routerLink="/" fragment="story">Our Craft</a></li>
              <li><a routerLink="/" fragment="reviews">Customer Love</a></li>
            </ul>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul>
              <li><a routerLink="/cart">Baking Tray ({{ service.cartCount() }})</a></li>
              <li><a routerLink="/admin">Admin Dashboard</a></li>
              <li><a routerLink="/" fragment="how-it-works">How to Order</a></li>
            </ul>
          </div>
          <div>
            <h4>From Our Kitchen</h4>
            <ul>
              <li>{{ service.products().length }} Handcrafted Treats</li>
              <li>Maida &amp; Wholesome Ragi</li>
              <li>100% Eggless Options</li>
              <li>Fresh Daily by Pre-Order</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© {{ currentYear }} VS Backings. Crafted warm from our home oven.</span>
          <div class="footer-meta-right">
            <button type="button" class="motion-toggle" (click)="smoothScroll.toggleCalmMotion()">
              <span class="motion-dot" [class.off]="smoothScroll.calmMotion()"></span>
              {{ smoothScroll.calmMotion() ? 'Motion: Calm' : 'Motion: Smooth' }}
            </button>
            <span class="hand-note">Sweetness, the homemade way ♡</span>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class AppComponent implements AfterViewInit, OnDestroy {
  service = inject(BakeryService);
  readonly smoothScroll = inject(SmoothScrollService);
  private readonly router = inject(Router);

  @ViewChild('progressBar') progressBar?: ElementRef<HTMLElement>;
  @ViewChild('siteHeader') siteHeader?: ElementRef<HTMLElement>;

  cartBump = signal(false);
  currentYear = new Date().getFullYear();

  private bumpTimer?: ReturnType<typeof setTimeout>;
  private bumpStartTimer?: ReturnType<typeof setTimeout>;
  private routeTimer?: ReturnType<typeof setTimeout>;
  private navSub?: Subscription;
  private lastSeenAdd = 0;

  constructor() {
    effect(() => {
      const addedAt = this.service.lastAddedAt();
      if (addedAt > 0 && addedAt !== this.lastSeenAdd) {
        this.lastSeenAdd = addedAt;
        this.cartBump.set(false);
        if (this.bumpStartTimer) clearTimeout(this.bumpStartTimer);
        if (this.bumpTimer) clearTimeout(this.bumpTimer);
        this.bumpStartTimer = setTimeout(() => {
          this.cartBump.set(true);
          this.bumpTimer = setTimeout(() => this.cartBump.set(false), 600);
        }, 16);
      }
    }, { allowSignalWrites: true });
  }

  ngAfterViewInit() {
    this.smoothScroll.init(
      this.progressBar?.nativeElement,
      this.siteHeader?.nativeElement
    );

    this.navSub = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => {
        const tree = this.router.parseUrl(event.urlAfterRedirects);
        if (this.routeTimer) clearTimeout(this.routeTimer);
        if (tree.fragment) {
          this.routeTimer = setTimeout(() => {
            this.smoothScroll.refresh();
            this.smoothScroll.scrollTo(`#${tree.fragment}`, -84);
          }, 90);
        } else {
          this.smoothScroll.scrollToTopImmediate();
        }
      });
  }

  ngOnDestroy() {
    this.navSub?.unsubscribe();
    if (this.routeTimer) clearTimeout(this.routeTimer);
    if (this.bumpStartTimer) clearTimeout(this.bumpStartTimer);
    if (this.bumpTimer) clearTimeout(this.bumpTimer);
  }
}
