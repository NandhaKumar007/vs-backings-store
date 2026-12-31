import { Component, computed, HostListener, inject, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BakeryService } from '../../services/bakery.service';
import { SmoothScrollService } from '../../services/smooth-scroll.service';
import { Order, Product } from '../../models/bakery.model';

type AdminTab = 'products' | 'orders';
type OrderFilter = 'All' | Order['status'];
type ProductFilter = 'All' | Product['category'];

interface ProductFormState {
  id: number | null;
  name: string;
  category: Product['category'];
  description: string;
  basePrice: number;
  stock: number;
  imageUrl: string;
  variants: ('Maida' | 'Ragi')[];
  eggOptions: ('Egg' | 'Eggless')[];
  availableToppings: string[];
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="route-view">
      <section class="inner-page shell admin-page">
        <div class="page-heading admin-heading">
          <div>
            <span class="eyebrow">Kitchen control</span>
            <h1>Admin dashboard</h1>
            <p>Add, edit, or remove menu items, manage stock, and track customer orders.</p>
          </div>
          <button type="button" class="primary-action admin-add-btn" (click)="openAddModal()">
            Add product <span>＋</span>
          </button>
        </div>

        <!-- KPI STRIP -->
        <div class="kpi-grid">
          <div class="kpi-card accent">
            <small>Total revenue</small>
            <strong>₹{{ service.totalRevenue() }}</strong>
          </div>
          <div class="kpi-card">
            <small>Active orders</small>
            <strong>{{ service.activeOrdersCount() }}</strong>
          </div>
          <div class="kpi-card">
            <small>Low stock items</small>
            <strong>{{ service.lowStockProducts().length }}</strong>
          </div>
          <div class="kpi-card">
            <small>Menu treats</small>
            <strong>{{ service.products().length }}</strong>
          </div>
        </div>

        <!-- LOW STOCK ALERT -->
        @if (service.lowStockProducts().length > 0) {
          <div class="stock-alert">
            <div class="alert-title">
              <span aria-hidden="true">!</span>
              <div>
                <strong>Low stock alert</strong>
                <small>{{ service.lowStockProducts().length }} treats running low on shelves</small>
              </div>
            </div>
            <div class="alert-products">
              @for (p of service.lowStockProducts(); track p.id) {
                <div>
                  <span>{{ p.name }}</span>
                  <b>{{ p.stock }} left</b>
                  <button type="button" (click)="quickRestock(p, 10)">+10</button>
                </div>
              }
            </div>
          </div>
        }

        <!-- ADMIN TABS -->
        <div class="admin-tabs" role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="activeTab() === 'products'"
            [class.active]="activeTab() === 'products'"
            (click)="activeTab.set('products')"
          >
            Products <span>{{ service.products().length }}</span>
          </button>
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="activeTab() === 'orders'"
            [class.active]="activeTab() === 'orders'"
            (click)="activeTab.set('orders')"
          >
            Orders <span>{{ service.orders().length }}</span>
          </button>
        </div>

        <!-- PRODUCTS MANAGEMENT TAB -->
        @if (activeTab() === 'products') {
          <div class="menu-controls admin-controls">
            <div class="filter-pills">
              @for (cat of productCategories; track cat) {
                <button type="button" [class.active]="productFilter() === cat" (click)="productFilter.set(cat)">
                  {{ cat === 'All' ? 'All (' + service.products().length + ')' : cat + 's' }}
                </button>
              }
            </div>
            <div class="admin-tools-right">
              <div class="menu-search">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="7"></circle>
                  <path d="m20 20-3.5-3.5"></path>
                </svg>
                <input
                  type="search"
                  [ngModel]="productSearch()"
                  (ngModelChange)="productSearch.set($event)"
                  placeholder="Search menu items..."
                  aria-label="Search admin products"
                >
                @if (productSearch()) {
                  <button type="button" class="search-clear" (click)="productSearch.set('')" aria-label="Clear search">×</button>
                }
              </div>
              @if (confirmReset()) {
                <div class="inline-confirm">
                  <button type="button" class="danger-chip" (click)="resetCatalog()">Confirm reset</button>
                  <button type="button" class="ghost-chip" (click)="confirmReset.set(false)">Cancel</button>
                </div>
              } @else {
                <button type="button" class="ghost-chip" (click)="confirmReset.set(true)">Reset menu</button>
              }
            </div>
          </div>

          @if (filteredProducts().length === 0) {
            <div class="empty-orders">
              <span aria-hidden="true">🍰</span>
              <h3>No products found</h3>
              <p>Try a different search or click "Add product" to create a new bake.</p>
            </div>
          } @else {
            <div class="admin-products-grid">
              @for (p of filteredProducts(); track p.id; let i = $index) {
                <article class="admin-product-card" [style.animation-delay.ms]="(i % 12) * 35">
                  <div class="admin-prod-media">
                    <img [src]="p.imageUrl" [alt]="p.name" loading="lazy">
                    <span class="category-tag">{{ p.category }}</span>
                    @if (p.stock === 0) {
                      <span class="stock-tag sold">Sold out</span>
                    } @else if (p.stock <= 5) {
                      <span class="stock-tag">Low: {{ p.stock }}</span>
                    }
                  </div>
                  <div class="admin-prod-body">
                    <div class="admin-prod-head">
                      <h3>{{ p.name }}</h3>
                      <strong>₹{{ p.basePrice }}</strong>
                    </div>
                    <p>{{ p.description }}</p>
                    <div class="product-meta">
                      @for (v of p.variants; track v) {
                        <span class="mini-pill" [class.ragi]="v === 'Ragi'">{{ v }}</span>
                      }
                      @for (e of p.eggOptions; track e) {
                        <span class="mini-pill">{{ e }}</span>
                      }
                    </div>

                    <div class="admin-prod-stock">
                      <span>Stock</span>
                      <div class="qty-row compact">
                        <button type="button" (click)="adjustStock(p, -1)" aria-label="Decrease stock">−</button>
                        <span>{{ p.stock }}</span>
                        <button type="button" (click)="adjustStock(p, 1)" aria-label="Increase stock">+</button>
                      </div>
                      <button type="button" class="restock-mini" (click)="quickRestock(p, 10)">+10</button>
                    </div>

                    <div class="admin-prod-actions">
                      @if (pendingDeleteId() === p.id) {
                        <button type="button" class="danger-btn" (click)="confirmDelete(p)">Delete</button>
                        <button type="button" class="edit-btn" (click)="pendingDeleteId.set(null)">Cancel</button>
                      } @else {
                        <button type="button" class="edit-btn" (click)="openEditModal(p)">Edit item</button>
                        <button type="button" class="delete-btn" (click)="pendingDeleteId.set(p.id)">Remove</button>
                      }
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        }

        <!-- ORDERS TAB -->
        @if (activeTab() === 'orders') {
          <div class="orders-toolbar">
            <h2>Recent orders ({{ filteredOrders().length }})</h2>
            <div class="filter-pills">
              @for (status of statusFilters; track status) {
                <button type="button" [class.active]="orderFilter() === status" (click)="orderFilter.set(status)">
                  {{ status }}
                </button>
              }
            </div>
          </div>

          @if (filteredOrders().length === 0) {
            <div class="empty-orders">
              <span aria-hidden="true">◇</span>
              <h3>{{ service.orders().length === 0 ? 'No orders yet' : 'No matching orders' }}</h3>
              <p>{{ service.orders().length === 0 ? 'New customer orders placed in the tray will appear right here.' : 'Try selecting another order status filter above.' }}</p>
            </div>
          } @else {
            <div class="orders-grid">
              @for (o of filteredOrders(); track o.id; let i = $index) {
                <article class="admin-order-card" [style.animation-delay.ms]="i * 55">
                  <div class="order-card-top">
                    <div>
                      <span class="eyebrow no-line">Order</span>
                      <h3>#{{ o.id }}</h3>
                    </div>
                    <strong>₹{{ o.totalAmount }}</strong>
                  </div>

                  <div class="customer-line">
                    <span>{{ o.customerName.charAt(0).toUpperCase() }}</span>
                    <div>
                      <strong>{{ o.customerName }}</strong>
                      <small>+91 {{ o.phone }}</small>
                    </div>
                  </div>

                  @if (o.items.length) {
                    <div class="order-items-mini">
                      @for (item of o.items; track $index) {
                        <div>
                          <strong>{{ item.quantity }}×</strong> {{ item.product.name }} ({{ item.size }}, {{ item.variant }}, {{ item.eggOption }})
                        </div>
                      }
                    </div>
                  }

                  <p class="delivery-line">Delivery <strong>{{ o.deliveryDate }}</strong></p>

                  <div class="order-card-actions">
                    <select
                      [ngModel]="o.status"
                      (ngModelChange)="updateStatus(o.id, $event)"
                      [class]="o.status.toLowerCase().replaceAll(' ', '-')"
                      [attr.aria-label]="'Update status for order ' + o.id"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Baking">Baking</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                    <a [href]="service.getWhatsAppLink(o)" target="_blank" rel="noopener">WhatsApp <span>↗</span></a>
                  </div>
                </article>
              }
            </div>
          }
        }
      </section>
    </div>

    <!-- ADMIN TOAST -->
    @if (toast(); as msg) {
      <div class="snack-toast" role="status" aria-live="polite">
        <span class="toast-mascot" aria-hidden="true">✓</span>
        <div class="toast-copy">
          <strong>Kitchen updated</strong>
          <small>{{ msg }}</small>
        </div>
      </div>
    }

    <!-- ADD / EDIT PRODUCT MODAL -->
    @if (showProductModal()) {
      <div class="modal-backdrop" (click)="closeProductModal()">
        <div
          class="custom-modal admin-form-modal"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="form.id ? 'Edit product' : 'Add product'"
          (click)="$event.stopPropagation()"
        >
          <button type="button" class="modal-close" (click)="closeProductModal()" aria-label="Close">×</button>

          <div class="modal-product">
            <img [src]="form.imageUrl || '/images/products/cake-01.jpg'" [alt]="form.name || 'Preview'">
            <div>
              <span class="eyebrow no-line">{{ form.id ? 'Update menu item' : 'New menu item' }}</span>
              <h3>{{ form.id ? 'Edit product' : 'Add a new treat' }}</h3>
              <p>Changes appear immediately on the storefront.</p>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="option-group">
              <label for="prod-name">Product name *</label>
              <input id="prod-name" class="admin-input" [(ngModel)]="form.name" placeholder="e.g. Belgian Truffle Brownie">
            </div>
            <div class="option-group">
              <label for="prod-cat">Category *</label>
              <select id="prod-cat" class="admin-input" [(ngModel)]="form.category">
                <option value="Brownie">Brownie</option>
                <option value="Cake">Cake</option>
                <option value="Cupcake">Cupcake</option>
                <option value="Cookie">Cookie</option>
              </select>
            </div>
          </div>

          <div class="option-group">
            <label for="prod-desc">Description *</label>
            <textarea
              id="prod-desc"
              class="admin-input admin-textarea"
              [(ngModel)]="form.description"
              rows="2"
              placeholder="Short appetizing description for the product card"
            ></textarea>
          </div>

          <div class="form-grid-2">
            <div class="option-group">
              <label for="prod-price">Base price (₹ for 500g) *</label>
              <input id="prod-price" class="admin-input" type="number" min="1" [(ngModel)]="form.basePrice">
            </div>
            <div class="option-group">
              <label for="prod-stock">Stock quantity *</label>
              <input id="prod-stock" class="admin-input" type="number" min="0" [(ngModel)]="form.stock">
            </div>
          </div>

          <div class="form-grid-2">
            <div class="option-group">
              <label>Flour options *</label>
              <div class="segmented cols-2">
                @for (v of allVariants; track v) {
                  <button type="button" [class.active]="form.variants.includes(v)" (click)="toggleVariant(v)">
                    {{ v }}
                  </button>
                }
              </div>
            </div>
            <div class="option-group">
              <label>Egg options *</label>
              <div class="segmented cols-2">
                @for (e of allEggOptions; track e) {
                  <button type="button" [class.active]="form.eggOptions.includes(e)" (click)="toggleEggOption(e)">
                    {{ e }}
                  </button>
                }
              </div>
            </div>
          </div>

          <div class="option-group">
            <label>Choose photo from gallery <small>or paste URL / upload below</small></label>
            <div class="gallery-picker">
              @for (img of service.galleryImages; track img.url) {
                <button
                  type="button"
                  class="gallery-thumb"
                  [class.active]="form.imageUrl === img.url"
                  (click)="form.imageUrl = img.url"
                  [title]="img.label"
                >
                  <img [src]="img.url" [alt]="img.label" loading="lazy">
                </button>
              }
            </div>
            <div class="image-url-row">
              <input class="admin-input" [(ngModel)]="form.imageUrl" placeholder="Paste image URL or /images/products/...">
              <label class="upload-chip">
                Upload
                <input type="file" accept="image/*" hidden (change)="onFileSelected($event)">
              </label>
            </div>
          </div>

          <div class="option-group">
            <label>Available toppings</label>
            <div class="topping-grid">
              @for (t of toppingOptions(); track t) {
                <button type="button" [class.active]="form.availableToppings.includes(t)" (click)="toggleTopping(t)">
                  <span>{{ form.availableToppings.includes(t) ? '✓' : '+' }}</span>{{ t }}
                </button>
              }
            </div>
            <div class="image-url-row" style="margin-top: 10px;">
              <input
                class="admin-input"
                [(ngModel)]="customTopping"
                placeholder="Add custom topping (e.g. Hazelnuts)"
                (keydown.enter)="$event.preventDefault(); addCustomTopping()"
              >
              <button type="button" class="upload-chip" (click)="addCustomTopping()">Add</button>
            </div>
          </div>

          @if (formError()) {
            <p class="form-error">{{ formError() }}</p>
          }

          <div class="modal-footer">
            <div>
              <small>Preview price (500g)</small>
              <strong>₹{{ form.basePrice || 0 }}</strong>
            </div>
            <button type="button" class="modal-add" (click)="saveProduct()">
              {{ form.id ? 'Save changes' : 'Add to menu' }} <span>→</span>
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AdminComponent implements OnDestroy {
  service = inject(BakeryService);
  private readonly smoothScroll = inject(SmoothScrollService);

  activeTab = signal<AdminTab>('products');
  orderFilter = signal<OrderFilter>('All');
  productFilter = signal<ProductFilter>('All');
  productSearch = signal('');
  showProductModal = signal(false);
  pendingDeleteId = signal<number | null>(null);
  confirmReset = signal(false);
  formError = signal<string | null>(null);
  toast = signal<string | null>(null);
  customTopping = '';

  readonly statusFilters: OrderFilter[] = ['All', 'Pending', 'Baking', 'Out for Delivery', 'Delivered'];
  readonly productCategories: ProductFilter[] = ['All', 'Brownie', 'Cake', 'Cupcake', 'Cookie'];
  readonly allVariants: ('Maida' | 'Ragi')[] = ['Maida', 'Ragi'];
  readonly allEggOptions: ('Egg' | 'Eggless')[] = ['Egg', 'Eggless'];

  form: ProductFormState = this.createEmptyForm();
  private toastTimer?: ReturnType<typeof setTimeout>;

  toppingOptions = computed(() => {
    const set = new Set([...this.service.defaultToppings, ...this.form.availableToppings]);
    return [...set];
  });

  filteredProducts = computed(() => {
    const cat = this.productFilter();
    const query = this.productSearch().trim().toLowerCase();
    return this.service.products().filter(p => {
      if (cat !== 'All' && p.category !== cat) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    });
  });

  filteredOrders = computed(() => {
    const status = this.orderFilter();
    const orders = this.service.orders();
    return status === 'All' ? orders : orders.filter(o => o.status === status);
  });

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.showProductModal()) {
      this.closeProductModal();
    }
  }

  private createEmptyForm(): ProductFormState {
    return {
      id: null,
      name: '',
      category: 'Brownie',
      description: '',
      basePrice: 350,
      stock: 10,
      imageUrl: '/images/products/brownie-01.jpg',
      variants: ['Maida', 'Ragi'],
      eggOptions: ['Egg', 'Eggless'],
      availableToppings: ['Walnuts', 'Dark Choco Chips', 'White Choco Drizzle', 'Almonds']
    };
  }

  openAddModal() {
    this.form = this.createEmptyForm();
    this.customTopping = '';
    this.formError.set(null);
    this.showProductModal.set(true);
    this.smoothScroll.stop();
  }

  openEditModal(p: Product) {
    this.form = {
      id: p.id,
      name: p.name,
      category: p.category,
      description: p.description,
      basePrice: p.basePrice,
      stock: p.stock,
      imageUrl: p.imageUrl,
      variants: [...p.variants],
      eggOptions: [...p.eggOptions],
      availableToppings: [...p.availableToppings]
    };
    this.customTopping = '';
    this.formError.set(null);
    this.pendingDeleteId.set(null);
    this.showProductModal.set(true);
    this.smoothScroll.stop();
  }

  closeProductModal() {
    this.showProductModal.set(false);
    this.smoothScroll.start();
  }

  toggleVariant(v: 'Maida' | 'Ragi') {
    if (this.form.variants.includes(v)) {
      if (this.form.variants.length > 1) {
        this.form.variants = this.form.variants.filter(item => item !== v);
      }
    } else {
      this.form.variants = [...this.form.variants, v];
    }
  }

  toggleEggOption(e: 'Egg' | 'Eggless') {
    if (this.form.eggOptions.includes(e)) {
      if (this.form.eggOptions.length > 1) {
        this.form.eggOptions = this.form.eggOptions.filter(item => item !== e);
      }
    } else {
      this.form.eggOptions = [...this.form.eggOptions, e];
    }
  }

  toggleTopping(t: string) {
    if (this.form.availableToppings.includes(t)) {
      this.form.availableToppings = this.form.availableToppings.filter(item => item !== t);
    } else {
      this.form.availableToppings = [...this.form.availableToppings, t];
    }
  }

  addCustomTopping() {
    const clean = this.customTopping.trim();
    if (!clean) return;
    if (!this.form.availableToppings.includes(clean)) {
      this.form.availableToppings = [...this.form.availableToppings, clean];
    }
    this.customTopping = '';
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 760;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          this.form.imageUrl = canvas.toDataURL('image/jpeg', 0.8);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  saveProduct() {
    const name = this.form.name.trim();
    const description = this.form.description.trim();
    const basePrice = Math.round(Number(this.form.basePrice));
    const stock = Math.max(0, Math.round(Number(this.form.stock)));
    const imageUrl = this.form.imageUrl.trim();

    if (name.length < 2) {
      this.formError.set('Please enter a product name.');
      return;
    }
    if (!description) {
      this.formError.set('Please add a short description.');
      return;
    }
    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      this.formError.set('Base price must be greater than ₹0.');
      return;
    }
    if (!imageUrl) {
      this.formError.set('Please select a gallery photo, paste a URL, or upload an image.');
      return;
    }

    const payload = {
      name,
      category: this.form.category,
      description,
      basePrice,
      stock,
      imageUrl,
      variants: [...this.form.variants],
      eggOptions: [...this.form.eggOptions],
      availableToppings: [...this.form.availableToppings]
    };

    if (this.form.id !== null) {
      this.service.updateProduct({ ...payload, id: this.form.id });
      this.notify(`Updated "${name}"`);
    } else {
      this.service.addProduct(payload);
      this.notify(`Added "${name}" to the menu`);
    }

    this.activeTab.set('products');
    this.closeProductModal();
    setTimeout(() => this.smoothScroll.refresh(), 100);
  }

  adjustStock(p: Product, delta: number) {
    this.service.setStock(p.id, p.stock + delta);
  }

  quickRestock(p: Product, amount: number) {
    this.service.restockProduct(p.id, amount);
    this.notify(`Restocked "${p.name}" (+${amount})`);
  }

  confirmDelete(p: Product) {
    this.service.deleteProduct(p.id);
    this.pendingDeleteId.set(null);
    this.notify(`Removed "${p.name}" from menu`);
    setTimeout(() => this.smoothScroll.refresh(), 80);
  }

  resetCatalog() {
    this.service.resetCatalogToDefault();
    this.confirmReset.set(false);
    this.productFilter.set('All');
    this.productSearch.set('');
    this.notify('Restored curated 18-item menu');
    setTimeout(() => this.smoothScroll.refresh(), 100);
  }

  updateStatus(id: string, status: Order['status']) {
    this.service.updateOrderStatus(id, status);
    this.notify(`Order #${id} marked as ${status}`);
  }

  private notify(message: string) {
    this.toast.set(message);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2800);
  }

  ngOnDestroy() {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.smoothScroll.start();
  }
}
