import { Injectable, signal, computed } from '@angular/core';
import { CartItem, Order, Product } from '../models/bakery.model';

export interface GalleryImageOption {
  url: string;
  label: string;
  category: Product['category'];
}

export const AVAILABLE_GALLERY_IMAGES: GalleryImageOption[] = [
  { url: '/images/products/brownie-01.jpg', label: 'Fudge Brownie Stack', category: 'Brownie' },
  { url: '/images/products/brownie-02.jpg', label: 'Square Cocoa Brownies', category: 'Brownie' },
  { url: '/images/products/brownie-03.jpg', label: 'Walnut Sundae Brownie', category: 'Brownie' },
  { url: '/images/products/cake-01.jpg', label: 'Chocolate Drip Cake', category: 'Cake' },
  { url: '/images/products/cake-02.jpg', label: 'Black Forest Gateau', category: 'Cake' },
  { url: '/images/products/cake-04.jpg', label: 'Raspberry Cream Cake', category: 'Cake' },
  { url: '/images/products/cake-05.jpg', label: 'Berry Celebration Cake', category: 'Cake' },
  { url: '/images/products/cake-07.jpg', label: 'Baked Cheesecake', category: 'Cake' },
  { url: '/images/products/cake-08.jpg', label: 'Coffee Mocha Layer Cake', category: 'Cake' },
  { url: '/images/products/cupcake-05.jpg', label: 'Pink Drip Birthday Cake', category: 'Cake' },
  { url: '/images/products/cupcake-06.jpg', label: 'Blackberry Vanilla Cake', category: 'Cake' },
  { url: '/images/products/cupcake-01.jpg', label: 'Vanilla Cloud Cupcake', category: 'Cupcake' },
  { url: '/images/products/cupcake-02.jpg', label: 'Mint Sprinkle Cupcakes', category: 'Cupcake' },
  { url: '/images/products/cupcake-03.jpg', label: 'Chocolate Fudge Cupcakes', category: 'Cupcake' },
  { url: '/images/products/cake-06.jpg', label: 'Funfetti Vanilla Cupcakes', category: 'Cupcake' },
  { url: '/images/products/cookie-01.jpg', label: 'Classic Choco Chip Cookies', category: 'Cookie' },
  { url: '/images/products/cookie-02.jpg', label: 'Sea Salt Choco Chunk', category: 'Cookie' },
  { url: '/images/products/cupcake-04.jpg', label: 'Funfetti Sugar Cookie', category: 'Cookie' }
];

export const DEFAULT_TOPPINGS = [
  'Walnuts',
  'Dark Choco Chips',
  'White Choco Drizzle',
  'Almonds',
  'Mixed Nuts',
  'Cashews',
  'Tutti Frutti',
  'Sprinkles',
  'Fresh Berries'
];

const CATALOG_VERSION = 'v2-unique-18';
const PRODUCTS_KEY = 'vs_products';
const VERSION_KEY = 'vs_catalog_version';
const CART_KEY = 'vs_cart';
const ORDERS_KEY = 'vs_orders';

const INITIAL_PRODUCTS: Product[] = [
  // Brownies (3)
  {
    id: 1,
    name: 'Classic Fudge Brownie',
    category: 'Brownie',
    description: 'Rich, crackly-top homemade brownie drizzled with melted dark chocolate.',
    basePrice: 350,
    stock: 12,
    imageUrl: '/images/products/brownie-01.jpg',
    variants: ['Maida', 'Ragi'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Walnuts', 'Dark Choco Chips', 'White Choco Drizzle', 'Almonds']
  },
  {
    id: 2,
    name: 'Double Chocolate Ragi Brownie',
    category: 'Brownie',
    description: 'Wholesome finger-millet brownie squares packed with deep cocoa richness.',
    basePrice: 400,
    stock: 4,
    imageUrl: '/images/products/brownie-02.jpg',
    variants: ['Ragi'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Mixed Nuts', 'Dark Choco Chips', 'White Choco Drizzle', 'Almonds']
  },
  {
    id: 3,
    name: 'Walnut Sundae Brownie',
    category: 'Brownie',
    description: 'Warm fudgy walnut brownie dressed in glossy chocolate sauce and roasted nuts.',
    basePrice: 440,
    stock: 9,
    imageUrl: '/images/products/brownie-03.jpg',
    variants: ['Maida', 'Ragi'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Walnuts', 'Dark Choco Chips', 'Almonds', 'White Choco Drizzle']
  },

  // Cakes (8)
  {
    id: 4,
    name: 'Rich Chocolate Drip Cake',
    category: 'Cake',
    description: 'Velvety cocoa sponge wrapped in chocolate ganache swirls and dark drip.',
    basePrice: 520,
    stock: 7,
    imageUrl: '/images/products/cake-01.jpg',
    variants: ['Maida', 'Ragi'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Dark Choco Chips', 'Roasted Almonds', 'Walnuts', 'White Choco Drizzle']
  },
  {
    id: 5,
    name: 'Black Forest Gateau',
    category: 'Cake',
    description: 'Layered chocolate sponge stacked with juicy cherries, cream, and dark drip.',
    basePrice: 560,
    stock: 5,
    imageUrl: '/images/products/cake-02.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Dark Choco Chips', 'Fresh Berries', 'White Choco Drizzle']
  },
  {
    id: 6,
    name: 'Raspberry Cream Cake',
    category: 'Cake',
    description: 'Delicate vanilla sponge layered with silky cream, pistachios, and bright raspberries.',
    basePrice: 540,
    stock: 6,
    imageUrl: '/images/products/cake-04.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Fresh Berries', 'White Choco Drizzle', 'Almonds']
  },
  {
    id: 7,
    name: 'Berry Celebration Cake',
    category: 'Cake',
    description: 'Cloud-soft white cream sponge crowned with fresh strawberries and blueberries.',
    basePrice: 620,
    stock: 4,
    imageUrl: '/images/products/cake-05.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Fresh Berries', 'White Choco Drizzle', 'Cashews']
  },
  {
    id: 8,
    name: 'Classic Baked Cheesecake',
    category: 'Cake',
    description: 'Silky, gently browned vanilla cheesecake on a crisp buttery biscuit crust.',
    basePrice: 580,
    stock: 6,
    imageUrl: '/images/products/cake-07.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Fresh Berries', 'Dark Choco Chips', 'White Choco Drizzle']
  },
  {
    id: 9,
    name: 'Coffee Mocha Layer Cake',
    category: 'Cake',
    description: 'Espresso-kissed sponge layered with whipped mocha cream and cocoa curls.',
    basePrice: 500,
    stock: 8,
    imageUrl: '/images/products/cake-08.jpg',
    variants: ['Maida', 'Ragi'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Dark Choco Chips', 'Walnuts', 'Almonds']
  },
  {
    id: 10,
    name: 'Pink Drip Celebration Cake',
    category: 'Cake',
    description: 'Playful funfetti vanilla layers finished with pink glaze and rainbow sprinkles.',
    basePrice: 590,
    stock: 5,
    imageUrl: '/images/products/cupcake-05.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Sprinkles', 'White Choco Drizzle', 'Tutti Frutti']
  },
  {
    id: 11,
    name: 'Blackberry Vanilla Cake',
    category: 'Cake',
    description: 'Fragrant vanilla layer cake frosted in whipped cream and topped with blackberries.',
    basePrice: 550,
    stock: 6,
    imageUrl: '/images/products/cupcake-06.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Fresh Berries', 'White Choco Drizzle', 'Almonds']
  },

  // Cupcakes (4)
  {
    id: 12,
    name: 'Vanilla Bean Cloud Cupcakes',
    category: 'Cupcake',
    description: 'Fluffy vanilla sponge topped with whipped buttercream and golden sugar sparkle.',
    basePrice: 270,
    stock: 11,
    imageUrl: '/images/products/cupcake-01.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Sprinkles', 'White Choco Drizzle', 'Tutti Frutti']
  },
  {
    id: 13,
    name: 'Mint Sprinkle Cupcakes',
    category: 'Cupcake',
    description: 'Soft golden cupcakes swirled with pastel mint cream and crisp rainbow sprinkles.',
    basePrice: 290,
    stock: 9,
    imageUrl: '/images/products/cupcake-02.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Sprinkles', 'White Choco Drizzle', 'Dark Choco Chips']
  },
  {
    id: 14,
    name: 'Chocolate Fudge Cupcakes',
    category: 'Cupcake',
    description: 'Moist cocoa cupcakes crowned with rich chocolate swirl frosting and mini chips.',
    basePrice: 310,
    stock: 8,
    imageUrl: '/images/products/cupcake-03.jpg',
    variants: ['Maida', 'Ragi'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Dark Choco Chips', 'Walnuts', 'White Choco Drizzle']
  },
  {
    id: 15,
    name: 'Funfetti Vanilla Cupcakes',
    category: 'Cupcake',
    description: 'Tender birthday-style cupcakes crowned with vanilla frosting and confetti bits.',
    basePrice: 280,
    stock: 10,
    imageUrl: '/images/products/cake-06.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Sprinkles', 'Tutti Frutti', 'White Choco Drizzle']
  },

  // Cookies (3)
  {
    id: 16,
    name: 'Classic Choco Chip Cookies',
    category: 'Cookie',
    description: 'Golden, chewy homemade butter cookies loaded with dark chocolate chips.',
    basePrice: 220,
    stock: 14,
    imageUrl: '/images/products/cookie-01.jpg',
    variants: ['Maida', 'Ragi'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Dark Choco Chips', 'Almonds', 'Walnuts']
  },
  {
    id: 17,
    name: 'Sea Salt Choco Chunk Cookies',
    category: 'Cookie',
    description: 'Thick bakery-style cookies with melty chocolate chunks and flaky sea salt.',
    basePrice: 270,
    stock: 10,
    imageUrl: '/images/products/cookie-02.jpg',
    variants: ['Maida', 'Ragi'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Dark Choco Chips', 'Walnuts', 'Almonds']
  },
  {
    id: 18,
    name: 'Funfetti Sugar Cookies',
    category: 'Cookie',
    description: 'Soft, pillowy vanilla sugar cookies packed with cheerful rainbow sprinkles.',
    basePrice: 240,
    stock: 12,
    imageUrl: '/images/products/cupcake-04.jpg',
    variants: ['Maida'],
    eggOptions: ['Egg', 'Eggless'],
    availableToppings: ['Sprinkles', 'White Choco Drizzle', 'Tutti Frutti']
  }
];

@Injectable({ providedIn: 'root' })
export class BakeryService {
  readonly galleryImages = AVAILABLE_GALLERY_IMAGES;
  readonly defaultToppings = DEFAULT_TOPPINGS;

  products = signal<Product[]>(this.loadProducts());
  cart = signal<CartItem[]>(this.loadCart());
  orders = signal<Order[]>(this.load(ORDERS_KEY, []));
  lastAddedAt = signal<number>(0);

  cartCount = computed(() => this.cart().reduce((sum, item) => sum + item.quantity, 0));
  cartTotal = computed(() => this.cart().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
  lowStockProducts = computed(() => this.products().filter(p => p.stock <= 5));
  totalRevenue = computed(() => this.orders().reduce((sum, o) => sum + o.totalAmount, 0));
  activeOrdersCount = computed(() => this.orders().filter(o => o.status !== 'Delivered').length);

  private loadProducts(): Product[] {
    const version = localStorage.getItem(VERSION_KEY);
    if (version !== CATALOG_VERSION) {
      localStorage.setItem(VERSION_KEY, CATALOG_VERSION);
      this.save(PRODUCTS_KEY, INITIAL_PRODUCTS);
      return INITIAL_PRODUCTS.map(p => ({ ...p }));
    }

    const saved = this.load<Product[] | null>(PRODUCTS_KEY, null);
    if (!saved || !Array.isArray(saved)) {
      this.save(PRODUCTS_KEY, INITIAL_PRODUCTS);
      return INITIAL_PRODUCTS.map(p => ({ ...p }));
    }
    return saved;
  }

  private loadCart(): CartItem[] {
    const items = this.load<CartItem[]>(CART_KEY, []);
    const productsById = new Map(this.products().map(product => [product.id, product]));
    return items
      .filter(item => productsById.has(item.product.id))
      .map(item => ({
        ...item,
        product: productsById.get(item.product.id)!
      }));
  }

  private load<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  private save(key: string, data: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn('Could not save data to localStorage:', error);
    }
  }

  calculateUnitPrice(basePrice: number, size: '250g' | '500g' | '1kg', toppingsCount: number): number {
    const multiplier = size === '250g' ? 0.6 : size === '500g' ? 1 : 1.9;
    return Math.round(basePrice * multiplier) + toppingsCount * 30;
  }

  // ===== Product CRUD (Admin) =====
  addProduct(input: Omit<Product, 'id'>): Product {
    const maxId = this.products().reduce((max, p) => Math.max(max, p.id), 0);
    const created: Product = { ...input, id: maxId + 1 };
    this.products.update(list => {
      const updated = [created, ...list];
      this.save(PRODUCTS_KEY, updated);
      return updated;
    });
    return created;
  }

  updateProduct(updatedProduct: Product) {
    this.products.update(list => {
      const updated = list.map(p => (p.id === updatedProduct.id ? { ...updatedProduct } : p));
      this.save(PRODUCTS_KEY, updated);
      return updated;
    });
    // Sync product details inside existing cart items
    this.cart.update(list => {
      const updated = list.map(item =>
        item.product.id === updatedProduct.id
          ? {
              ...item,
              product: { ...updatedProduct },
              unitPrice: this.calculateUnitPrice(updatedProduct.basePrice, item.size, item.toppings.length)
            }
          : item
      );
      this.save(CART_KEY, updated);
      return updated;
    });
  }

  deleteProduct(productId: number) {
    this.products.update(list => {
      const updated = list.filter(p => p.id !== productId);
      this.save(PRODUCTS_KEY, updated);
      return updated;
    });
    this.cart.update(list => {
      const updated = list.filter(item => item.product.id !== productId);
      this.save(CART_KEY, updated);
      return updated;
    });
  }

  restockProduct(productId: number, amount: number) {
    this.products.update(list => {
      const updated = list.map(p =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + amount) } : p
      );
      this.save(PRODUCTS_KEY, updated);
      return updated;
    });
  }

  setStock(productId: number, stock: number) {
    this.products.update(list => {
      const updated = list.map(p =>
        p.id === productId ? { ...p, stock: Math.max(0, Math.round(stock)) } : p
      );
      this.save(PRODUCTS_KEY, updated);
      return updated;
    });
  }

  resetCatalogToDefault() {
    const fresh = INITIAL_PRODUCTS.map(p => ({ ...p }));
    this.products.set(fresh);
    localStorage.setItem(VERSION_KEY, CATALOG_VERSION);
    this.save(PRODUCTS_KEY, fresh);
  }

  // ===== Cart & Orders =====
  addToCart(item: CartItem) {
    this.cart.update(list => {
      const updated = [...list, item];
      this.save(CART_KEY, updated);
      return updated;
    });
    this.lastAddedAt.set(Date.now());
  }

  updateCartQuantity(index: number, delta: number) {
    this.cart.update(list => {
      const updated = list
        .map((item, i) => (i === index ? { ...item, quantity: item.quantity + delta } : item))
        .filter(item => item.quantity > 0);
      this.save(CART_KEY, updated);
      return updated;
    });
  }

  removeFromCart(index: number) {
    this.cart.update(list => {
      const updated = list.filter((_, i) => i !== index);
      this.save(CART_KEY, updated);
      return updated;
    });
  }

  placeOrder(customerName: string, phone: string, deliveryDate: string): Order {
    const newOrder: Order = {
      id: 'VS-' + Math.floor(1000 + Math.random() * 9000),
      customerName,
      phone,
      deliveryDate,
      items: this.cart(),
      totalAmount: this.cartTotal(),
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    this.products.update(list => {
      const updated = list.map(prod => {
        const orderedQty = newOrder.items
          .filter(i => i.product.id === prod.id)
          .reduce((sum, i) => sum + i.quantity, 0);
        return orderedQty > 0 ? { ...prod, stock: Math.max(0, prod.stock - orderedQty) } : prod;
      });
      this.save(PRODUCTS_KEY, updated);
      return updated;
    });

    this.orders.update(list => {
      const updated = [newOrder, ...list];
      this.save(ORDERS_KEY, updated);
      return updated;
    });

    this.cart.set([]);
    this.save(CART_KEY, []);
    return newOrder;
  }

  updateOrderStatus(orderId: string, status: Order['status']) {
    this.orders.update(list => {
      const updated = list.map(o => (o.id === orderId ? { ...o, status } : o));
      this.save(ORDERS_KEY, updated);
      return updated;
    });
  }

  getWhatsAppLink(order: Order): string {
    const cleanPhone = order.phone.replace(/\D/g, '');
    const msg = encodeURIComponent(
      `Hi ${order.customerName}! Your VS Backings order #${order.id} (₹${order.totalAmount}) is now *${order.status}*. Expected delivery: ${order.deliveryDate}. Thank you!`
    );
    return `https://wa.me/91${cleanPhone}?text=${msg}`;
  }
}
