import { Component, computed, HostListener, inject, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BakeryService } from '../../services/bakery.service';
import { SmoothScrollService } from '../../services/smooth-scroll.service';
import { Product } from '../../models/bakery.model';
import { RevealDirective } from '../../directives/reveal.directive';

interface ShowcaseCard {
  category: Product['category'];
  label: string;
  tagline: string;
  image: string;
}

@Component({
  selector: 'app-storefront',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RevealDirective],
  template: `
    <div class="route-view">
      <!-- HERO -->
      <section class="hero shell">
        <div class="hero-copy">
          <div class="hero-kicker">
            <i aria-hidden="true">✦</i>
            <span>Small-batch home bakery</span>
          </div>
          <h1>
            <span class="hero-line-mask"><span>Every bite</span></span>
            <span class="hero-line-mask"><span>tastes like</span></span>
            <span class="hero-line-mask"><span><em>warm home.</em></span></span>
          </h1>
          <p class="hero-sub">
            Handcrafted brownies, tea cakes, cupcakes, and cookies — baked fresh to order with your choice of Maida or wholesome Ragi, Egg or Eggless.
          </p>
          <div class="hero-actions">
            <a class="hero-button" href="#menu">Explore the menu <span>→</span></a>
            <a class="hero-ghost" href="#story">Our baking story</a>
          </div>
          <div class="hero-metrics">
            <div class="hero-metric">
              <strong>{{ service.products().length }}</strong>
              <span>Signature bakes</span>
            </div>
            <div class="hero-metric">
              <strong>100%</strong>
              <span>Homemade batches</span>
            </div>
            <div class="hero-metric">
              <strong>24h</strong>
              <span>Freshly prepped</span>
            </div>
          </div>
        </div>

        <div class="hero-art">
          <div class="hero-glow" aria-hidden="true"></div>
          <div class="hero-orbit orbit-one" aria-hidden="true"></div>
          <div class="hero-orbit orbit-two" aria-hidden="true"></div>
          <div class="parallax-wrap" data-parallax="0.06">
            <div class="hero-arch">
              <img src="/images/products/cake-01.jpg" alt="Rich handmade chocolate drip cake" width="900" height="1100" fetchpriority="high">
            </div>
          </div>
          <div class="parallax-wrap parallax-mini" data-parallax="-0.09" aria-hidden="true">
            <div class="hero-mini-photo">
              <img src="/images/products/cookie-01.jpg" alt="Warm chocolate chip cookies" width="400" height="400">
            </div>
          </div>
          <span class="hand-note hero-note-hand" aria-hidden="true">baked today!</span>
          <div class="parallax-wrap parallax-seal" data-parallax="-0.07">
            <div class="hero-seal">
              <strong>100%</strong>
              <span>homemade</span>
            </div>
          </div>
          <div class="parallax-wrap parallax-card" data-parallax="0.08">
            <div class="hero-floating-card">
              <span class="card-emoji" aria-hidden="true">🍫</span>
              <div>
                <strong>Crackly Fudge Brownies</strong>
                <small>Most loved · Ragi &amp; Maida</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- MARQUEE -->
      <div class="marquee-band" aria-hidden="true">
        <div class="marquee-track">
          <div class="marquee-group">
            @for (item of marqueeItems; track item) {
              <span class="marquee-item"><span class="star">✦</span> {{ item }}</span>
            }
          </div>
          <div class="marquee-group">
            @for (item of marqueeItems; track item + '-dup') {
              <span class="marquee-item"><span class="star">✦</span> {{ item }}</span>
            }
          </div>
        </div>
      </div>

      <!-- CATEGORY SHOWCASE -->
      <section class="category-showcase shell" id="categories">
        <div class="center-heading" appReveal="up">
          <span class="eyebrow">Pick your craving</span>
          <h2>Four kitchens of sweetness</h2>
          <p>Tap any collection to jump straight into our freshly baked menu and customize your treat.</p>
        </div>
        <div class="showcase-grid">
          @for (card of showcaseCards; track card.category; let idx = $index) {
            <button
              type="button"
              class="showcase-card"
              [class.active]="filter() === card.category"
              (click)="jumpToCategory(card.category)"
              appReveal="up"
              [revealDelay]="idx * 80"
            >
              <img [src]="card.image" [alt]="card.label" loading="lazy" width="600" height="600">
              <div class="showcase-content">
                <div>
                  <small>{{ categoryCount(card.category) }} bakes · {{ card.tagline }}</small>
                  <strong>{{ card.label }}</strong>
                </div>
                <span class="showcase-arrow" aria-hidden="true">↗</span>
              </div>
            </button>
          }
        </div>
      </section>

      <!-- MENU -->
      <section class="menu-section shell" id="menu">
        <div class="menu-header" appReveal="up">
          <div>
            <span class="eyebrow">From our oven</span>
            <h2>Made to make you smile</h2>
          </div>
        </div>

        <div class="menu-controls" appReveal="fade" [revealDelay]="80">
          <div class="filter-pills" role="tablist" aria-label="Filter menu by category">
            <button type="button" [class.active]="filter() === 'All'" (click)="setFilter('All')">
              All treats ({{ service.products().length }})
            </button>
            @for (category of categories(); track category) {
              <button type="button" [class.active]="filter() === category" (click)="setFilter(category)">
                {{ categoryLabel(category) }}
              </button>
            }
          </div>

          <div class="menu-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7"></circle>
              <path d="m20 20-3.5-3.5"></path>
            </svg>
            <input
              type="search"
              [ngModel]="searchQuery()"
              (ngModelChange)="onSearch($event)"
              placeholder="Search brownies, red velvet..."
              aria-label="Search menu treats"
            >
            @if (searchQuery()) {
              <button type="button" class="search-clear" (click)="onSearch('')" aria-label="Clear search">×</button>
            }
          </div>
        </div>

        @if (filteredProducts().length === 0) {
          <div class="no-results">
            <div class="empty-plate" aria-hidden="true">🍪</div>
            <h3>No treats matched "{{ searchQuery() }}"</h3>
            <p>Try searching another flavor or reset your filter to explore the full oven menu.</p>
            <button type="button" class="load-more" (click)="resetFilters()">Show all treats <span>↺</span></button>
          </div>
        } @else {
          <div class="product-grid">
            @for (p of visibleProducts(); track p.id; let i = $index) {
              <article class="product-card" [style.animation-delay.ms]="(i % 12) * 45">
                <div class="product-image" [ngClass]="'category-' + p.category.toLowerCase()">
                  <img [src]="p.imageUrl" [alt]="p.name" loading="lazy" decoding="async" width="600" height="440" />
                  <span class="category-tag">{{ p.category }}</span>
                  @if (p.stock === 0) {
                    <span class="stock-tag sold">Sold out</span>
                  } @else if (p.stock <= 5) {
                    <span class="stock-tag">Only {{ p.stock }} left</span>
                  }
                </div>
                <div class="product-body">
                  <div class="product-meta">
                    <span class="mini-pill">Eggless ✓</span>
                    @if (p.variants.includes('Ragi')) {
                      <span class="mini-pill ragi">Ragi option</span>
                    }
                  </div>
                  <h3>{{ p.name }}</h3>
                  <p>{{ p.description }}</p>
                  <div class="product-footer">
                    <div class="price">
                      <small>Starting from</small>
                      <strong>₹{{ p.basePrice }}</strong>
                    </div>
                    <button type="button" class="add-button" [disabled]="p.stock === 0" (click)="openModal(p)">
                      {{ p.stock === 0 ? 'Sold out' : 'Customize' }} <span>＋</span>
                    </button>
                  </div>
                </div>
              </article>
            }
          </div>

          <div class="catalog-footer">
            <span>Showing {{ visibleProducts().length }} of {{ filteredProducts().length }} freshly baked treats</span>
            <div class="progress-track" aria-hidden="true">
              <div class="progress-fill" [style.transform]="'scaleX(' + (visibleProducts().length / filteredProducts().length) + ')'"></div>
            </div>
            @if (visibleProducts().length < filteredProducts().length) {
              <button type="button" class="load-more" (click)="loadMore()">
                Show more treats <span>↓</span>
              </button>
            }
          </div>
        }
      </section>

      <!-- STORY / CRAFT -->
      <section class="story-section shell" id="story">
        <div class="story-grid" appReveal="scale">
          <div class="story-photos" appReveal="left" [revealDelay]="100">
            <div class="story-photo-main">
              <img src="/images/products/brownie-02.jpg" alt="Hand-cut homemade chocolate brownies" loading="lazy" width="800" height="700">
            </div>
            <div class="story-photo-inset">
              <img src="/images/products/brownie-01.jpg" alt="Chocolate drizzle over fudgy brownies" loading="lazy" width="500" height="500">
            </div>
          </div>

          <div class="story-copy" appReveal="right" [revealDelay]="140">
            <span class="eyebrow">Our philosophy</span>
            <h2>Slow-baked, honest, and <em>never</em> factory-made.</h2>
            <p>
              At VS Backings, every batch begins the moment you place your order. We cream real butter, fold rich cocoa, and give every flour option — classic Maida or nutty Ragi — the same homemade care.
            </p>
            <div class="craft-list">
              <div class="craft-item">
                <span class="craft-icon" aria-hidden="true">🌾</span>
                <div>
                  <strong>Maida &amp; Ragi</strong>
                  <small>Wholesome finger-millet options for guilt-free indulgence.</small>
                </div>
              </div>
              <div class="craft-item">
                <span class="craft-icon" aria-hidden="true">🥚</span>
                <div>
                  <strong>Egg or Eggless</strong>
                  <small>Every treat crafted equally soft, rich, and celebratory.</small>
                </div>
              </div>
              <div class="craft-item">
                <span class="craft-icon" aria-hidden="true">✨</span>
                <div>
                  <strong>Custom Toppings</strong>
                  <small>Walnuts, dark chips, white drizzle, almonds &amp; more.</small>
                </div>
              </div>
              <div class="craft-item">
                <span class="craft-icon" aria-hidden="true">🔥</span>
                <div>
                  <strong>Baked to Order</strong>
                  <small>No cold-storage shelves. Warm, fresh boxes only.</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- HOW IT WORKS -->
      <section class="steps-section shell" id="how-it-works">
        <div class="center-heading" appReveal="up">
          <span class="eyebrow">Simple ordering</span>
          <h2>From oven to your table</h2>
        </div>
        <div class="steps-grid">
          <article class="step-card" appReveal="up" [revealDelay]="0">
            <div class="step-num">01</div>
            <h3>Choose your treat</h3>
            <p>Explore our curated homemade brownies, cakes, cupcakes, and cookies tailored for tea time or celebrations.</p>
          </article>
          <article class="step-card" appReveal="up" [revealDelay]="110">
            <div class="step-num">02</div>
            <h3>Make it yours</h3>
            <p>Pick your weight (250g, 500g, or 1kg), choose Maida or Ragi, Egg or Eggless, and pile on toppings.</p>
          </article>
          <article class="step-card" appReveal="up" [revealDelay]="220">
            <div class="step-num">03</div>
            <h3>Confirm on WhatsApp</h3>
            <p>Select your delivery date and send your order straight to our kitchen in one tap. We start baking!</p>
          </article>
        </div>
      </section>

      <!-- TESTIMONIALS -->
      <section class="reviews-section shell" id="reviews">
        <div class="center-heading" appReveal="up">
          <span class="eyebrow">Customer love</span>
          <h2>Sweet words from happy homes</h2>
        </div>
        <div class="reviews-grid">
          <article class="review-card" appReveal="up" [revealDelay]="0">
            <div class="stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote>“The Double Chocolate Ragi Brownie fooled everyone at my birthday dinner — unbelievably fudgy and not too sweet.”</blockquote>
            <div class="reviewer">
              <span class="reviewer-avatar">P</span>
              <div><strong>Priya S.</strong><small>Ordered Ragi Brownie Box</small></div>
            </div>
          </article>
          <article class="review-card featured" appReveal="up" [revealDelay]="110">
            <div class="stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote>“Softest eggless vanilla tea cake we’ve ever had. It arrived smelling straight out of the oven — ordering again this weekend!”</blockquote>
            <div class="reviewer">
              <span class="reviewer-avatar">A</span>
              <div><strong>Arjun &amp; Meera</strong><small>Family Celebration Order</small></div>
            </div>
          </article>
          <article class="review-card" appReveal="up" [revealDelay]="220">
            <div class="stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote>“Customizing flour, eggless preference, and toppings took seconds. The walnut chunk brownies disappeared in ten minutes.”</blockquote>
            <div class="reviewer">
              <span class="reviewer-avatar">K</span>
              <div><strong>Kavya R.</strong><small>Repeat Cookie &amp; Brownie Fan</small></div>
            </div>
          </article>
        </div>
      </section>

      <!-- CTA BANNER -->
      <section class="shell" appReveal="up">
        <div class="cta-banner">
          <div>
            <span class="eyebrow" style="color: var(--butter);">Ready to treat yourself?</span>
            <h2>Let’s bake something <em>unforgettable.</em></h2>
            <p>Pick your favorites, add them to your baking tray, and lock in your fresh delivery date.</p>
          </div>
          <a class="cta-button" routerLink="/cart">Open your baking tray <span>→</span></a>
        </div>
      </section>
    </div>

    <!-- TOAST -->
    @if (toast(); as message) {
      <div class="snack-toast" role="status" aria-live="polite">
        <span class="toast-mascot" aria-hidden="true">🍪</span>
        <div class="toast-copy">
          <strong>Added to your tray!</strong>
          <small>{{ message }}</small>
        </div>
        <a class="toast-cta" routerLink="/cart" (click)="toast.set(null)">View tray →</a>
      </div>
    }

    <!-- CUSTOMIZATION MODAL -->
    @if (selected(); as prod) {
      <div class="modal-backdrop" (click)="closeModal()">
        <div class="custom-modal" data-lenis-prevent role="dialog" aria-modal="true" [attr.aria-label]="'Customize ' + prod.name" (click)="$event.stopPropagation()">
          <button type="button" class="modal-close" (click)="closeModal()" aria-label="Close">×</button>
          <div class="modal-product">
            <img [src]="prod.imageUrl" [alt]="prod.name">
            <div>
              <span class="eyebrow no-line">{{ prod.category }}</span>
              <h3>{{ prod.name }}</h3>
              <p>{{ prod.description }}</p>
            </div>
          </div>

          <div class="option-group">
            <label>Choose weight</label>
            <div class="segmented">
              @for (choice of sizeChoices; track choice) {
                <button type="button" [class.active]="size === choice" (click)="size = choice">{{ choice }}</button>
              }
            </div>
          </div>

          <div class="option-grid">
            <div class="option-group">
              <label>Flour base</label>
              <div class="segmented" [class.cols-2]="prod.variants.length === 2" [style.grid-template-columns]="'repeat(' + prod.variants.length + ', 1fr)'">
                @for (v of prod.variants; track v) {
                  <button type="button" [class.active]="variant === v" (click)="variant = v">{{ v }}</button>
                }
              </div>
            </div>
            <div class="option-group">
              <label>Preference</label>
              <div class="segmented cols-2">
                @for (e of prod.eggOptions; track e) {
                  <button type="button" [class.active]="eggOption === e" (click)="eggOption = e">{{ e }}</button>
                }
              </div>
            </div>
          </div>

          <div class="option-group">
            <label>Add toppings <small>+₹30 each</small></label>
            <div class="topping-grid">
              @for (t of prod.availableToppings; track t) {
                <button type="button" [class.active]="selectedToppings().includes(t)" (click)="toggleTopping(t)">
                  <span>{{ selectedToppings().includes(t) ? '✓' : '+' }}</span>{{ t }}
                </button>
              }
            </div>
          </div>

          <div class="modal-footer">
            <div>
              <small>Your total ({{ size }} · {{ variant }})</small>
              <strong>₹{{ service.calculateUnitPrice(prod.basePrice, size, selectedToppings().length) }}</strong>
            </div>
            <button type="button" class="modal-add" (click)="addToCart(prod)">
              Add to tray <span>→</span>
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class StorefrontComponent implements OnDestroy {
  service = inject(BakeryService);
  private readonly smoothScroll = inject(SmoothScrollService);
  selected = signal<Product | null>(null);
  filter = signal<'All' | Product['category']>('All');
  searchQuery = signal('');
  private readonly pageSize = 12;
  private visibleCount = signal(this.pageSize);

  readonly sizeChoices: ('250g' | '500g' | '1kg')[] = ['250g', '500g', '1kg'];
  size: '250g' | '500g' | '1kg' = '500g';
  variant: 'Maida' | 'Ragi' = 'Maida';
  eggOption: 'Egg' | 'Eggless' = 'Eggless';
  selectedToppings = signal<string[]>([]);
  toast = signal<string | null>(null);
  private toastTimer: ReturnType<typeof setTimeout> | undefined;

  readonly marqueeItems = [
    'Small-Batch Baking',
    '100% Homemade',
    'Wholesome Ragi & Maida',
    'Egg & Eggless Options',
    'Handpicked Toppings',
    'Freshly Baked Daily',
    'WhatsApp Order Updates'
  ];

  readonly showcaseCards: ShowcaseCard[] = [
    { category: 'Brownie', label: 'Brownies', tagline: 'Fudgy & rich', image: '/images/products/brownie-02.jpg' },
    { category: 'Cake', label: 'Cakes', tagline: 'Soft & celebratory', image: '/images/products/cake-05.jpg' },
    { category: 'Cupcake', label: 'Cupcakes', tagline: 'Swirled & fluffy', image: '/images/products/cupcake-02.jpg' },
    { category: 'Cookie', label: 'Cookies', tagline: 'Golden & chewy', image: '/images/products/cookie-01.jpg' }
  ];

  categories = computed(() => [...new Set(this.service.products().map(product => product.category))]);

  filteredProducts = computed(() => {
    const category = this.filter();
    const query = this.searchQuery().trim().toLowerCase();
    return this.service.products().filter(product => {
      const matchesCat = category === 'All' || product.category === category;
      if (!matchesCat) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    });
  });

  visibleProducts = computed(() => this.filteredProducts().slice(0, this.visibleCount()));

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.selected()) {
      this.closeModal();
    }
  }

  categoryLabel(category: Product['category']): string {
    return `${category}s`;
  }

  categoryCount(category: Product['category']): number {
    return this.service.products().filter(p => p.category === category).length;
  }

  setFilter(category: 'All' | Product['category']) {
    this.filter.set(category);
    this.visibleCount.set(this.pageSize);
    setTimeout(() => this.smoothScroll.refresh(), 80);
  }

  jumpToCategory(category: Product['category']) {
    this.setFilter(category);
    this.smoothScroll.scrollTo('#menu', -84);
  }

  onSearch(query: string) {
    this.searchQuery.set(query);
    this.visibleCount.set(this.pageSize);
    setTimeout(() => this.smoothScroll.refresh(), 80);
  }

  resetFilters() {
    this.filter.set('All');
    this.searchQuery.set('');
    this.visibleCount.set(this.pageSize);
    setTimeout(() => this.smoothScroll.refresh(), 80);
  }

  loadMore() {
    this.visibleCount.update(count => Math.min(count + this.pageSize, this.filteredProducts().length));
    setTimeout(() => this.smoothScroll.refresh(), 100);
  }

  openModal(p: Product) {
    this.selected.set(p);
    this.variant = p.variants[0];
    this.eggOption = 'Eggless';
    this.size = '500g';
    this.selectedToppings.set([]);
    this.smoothScroll.stop();
  }

  closeModal() {
    this.selected.set(null);
    this.smoothScroll.start();
  }

  toggleTopping(t: string) {
    this.selectedToppings.update(list =>
      list.includes(t) ? list.filter(item => item !== t) : [...list, t]
    );
  }

  addToCart(prod: Product) {
    const unitPrice = this.service.calculateUnitPrice(prod.basePrice, this.size, this.selectedToppings().length);
    this.service.addToCart({
      product: prod,
      size: this.size,
      variant: this.variant,
      eggOption: this.eggOption,
      toppings: this.selectedToppings(),
      quantity: 1,
      unitPrice
    });
    this.closeModal();
    this.toast.set(`${prod.name} (${this.size}, ${this.variant})`);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 3200);
  }

  ngOnDestroy() {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.smoothScroll.start();
  }
}
