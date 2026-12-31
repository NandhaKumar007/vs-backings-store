import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BakeryService } from '../../services/bakery.service';
import { SmoothScrollService } from '../../services/smooth-scroll.service';
import { Order } from '../../models/bakery.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="route-view">
      <section class="inner-page shell">
        <div class="page-heading">
          <span class="eyebrow">{{ placedOrder() ? 'Order confirmed' : 'Your selection' }}</span>
          <h1>{{ placedOrder() ? 'Sweet choice!' : 'Your baking tray' }}</h1>
          @if (!placedOrder() && service.cartCount() > 0) {
            <p>{{ service.cartCount() }} handcrafted {{ service.cartCount() === 1 ? 'item' : 'items' }} ready to be baked fresh.</p>
          }
        </div>

        @if (placedOrder(); as ord) {
          <div class="success-card">
            <div class="success-confetti" aria-hidden="true">
              @for (piece of confettiPieces; track piece.left) {
                <span
                  class="confetti-piece"
                  [style.left.%]="piece.left"
                  [style.background]="piece.color"
                  [style.animation-delay.ms]="piece.delay"
                ></span>
              }
            </div>
            <div class="success-icon">✓</div>
            <span class="eyebrow no-line">Order #{{ ord.id }}</span>
            <h2>Your treats are in the oven!</h2>
            <p>We’ll bake everything fresh for <strong>{{ ord.deliveryDate }}</strong> and keep you updated on WhatsApp.</p>
            <div class="success-total">
              <small>Order total</small>
              <strong>₹{{ ord.totalAmount }}</strong>
            </div>
            <div class="success-actions">
              <a class="primary-action" [href]="service.getWhatsAppLink(ord)" target="_blank" rel="noopener">
                Send details on WhatsApp <span>→</span>
              </a>
              <a class="text-action" routerLink="/">Back to menu</a>
            </div>
          </div>
        } @else if (service.cart().length === 0) {
          <div class="empty-cart">
            <div class="empty-plate" aria-hidden="true">🍰</div>
            <h2>Your tray is waiting</h2>
            <p>Add something warm and delicious from our freshly baked home menu.</p>
            <a class="primary-action" routerLink="/">Browse the menu <span>→</span></a>
          </div>
        } @else {
          <div class="cart-layout">
            <div class="cart-items">
              @for (item of service.cart(); track $index; let i = $index) {
                <article class="cart-item" [style.animation-delay.ms]="i * 60">
                  <img [src]="item.product.imageUrl" [alt]="item.product.name">
                  <div class="cart-item-info">
                    <span class="eyebrow no-line">{{ item.product.category }}</span>
                    <h3>{{ item.product.name }}</h3>
                    <p>{{ item.size }} · {{ item.variant }} · {{ item.eggOption }}</p>
                    @if (item.toppings.length) {
                      <small>{{ item.toppings.join(' · ') }}</small>
                    }
                    <div class="qty-row">
                      <button type="button" (click)="service.updateCartQuantity($index, -1)" aria-label="Decrease quantity">−</button>
                      <span>{{ item.quantity }}</span>
                      <button type="button" (click)="service.updateCartQuantity($index, 1)" aria-label="Increase quantity">+</button>
                    </div>
                  </div>
                  <div class="cart-item-end">
                    <strong>₹{{ item.unitPrice * item.quantity }}</strong>
                    <button type="button" class="remove-btn" (click)="service.removeFromCart($index)">Remove</button>
                  </div>
                </article>
              }
            </div>

            <aside class="checkout-card">
              <span class="eyebrow no-line">Delivery details</span>
              <h2>Almost yours</h2>

              <label for="customer-name">Full name</label>
              <input id="customer-name" [(ngModel)]="customerName" placeholder="Enter your name" autocomplete="name">

              <label for="customer-phone">WhatsApp number</label>
              <div class="phone-field">
                <span>+91</span>
                <input id="customer-phone" [(ngModel)]="phone" inputmode="numeric" maxlength="10" placeholder="9876543210" autocomplete="tel">
              </div>

              <label for="delivery-date">Preferred delivery date</label>
              <input id="delivery-date" type="date" [min]="minDate" [(ngModel)]="deliveryDate">

              <div class="summary-lines">
                <div><span>Items ({{ service.cartCount() }})</span><span>₹{{ service.cartTotal() }}</span></div>
                <div><span>Packaging &amp; care</span><span>Complimentary</span></div>
              </div>

              <div class="checkout-total">
                <span>Total</span>
                <strong>₹{{ service.cartTotal() }}</strong>
              </div>

              <button
                type="button"
                class="checkout-button"
                [disabled]="!canCheckout()"
                (click)="checkout()"
              >
                Place order <span>→</span>
              </button>
              <p class="checkout-note">Payment &amp; final delivery timing confirmed on WhatsApp.</p>
            </aside>
          </div>
        }
      </section>
    </div>
  `
})
export class CartComponent {
  service = inject(BakeryService);
  private readonly smoothScroll = inject(SmoothScrollService);
  customerName = '';
  phone = '';
  deliveryDate = '';
  placedOrder = signal<Order | null>(null);
  readonly minDate = new Date().toISOString().split('T')[0];

  readonly confettiPieces = [
    { left: 8, color: '#f2c46d', delay: 40 },
    { left: 18, color: '#d98254', delay: 180 },
    { left: 29, color: '#6f865d', delay: 90 },
    { left: 42, color: '#f7e1d6', delay: 260 },
    { left: 55, color: '#f2c46d', delay: 130 },
    { left: 66, color: '#d98254', delay: 320 },
    { left: 78, color: '#a14b63', delay: 60 },
    { left: 89, color: '#6f865d', delay: 210 }
  ];

  canCheckout(): boolean {
    const cleanPhone = this.phone.replace(/\D/g, '');
    return this.customerName.trim().length >= 2 && cleanPhone.length >= 10 && !!this.deliveryDate;
  }

  checkout() {
    if (!this.canCheckout()) return;
    const order = this.service.placeOrder(this.customerName.trim(), this.phone.trim(), this.deliveryDate);
    this.placedOrder.set(order);
    this.smoothScroll.scrollTo(0);
  }
}
