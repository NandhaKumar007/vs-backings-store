import { Injectable, inject, NgZone, OnDestroy, signal } from '@angular/core';
import Lenis from 'lenis';

interface ParallaxItem {
  el: HTMLElement;
  speed: number;
  baseOffset: number;
}

@Injectable({ providedIn: 'root' })
export class SmoothScrollService implements OnDestroy {
  private readonly ngZone = inject(NgZone);
  private lenis?: Lenis;
  private rafId?: number;
  private scanRafId?: number;
  private progressEl?: HTMLElement;
  private headerEl?: HTMLElement;
  private isHeaderScrolled = false;
  private parallaxItems: ParallaxItem[] = [];
  private mutationObserver?: MutationObserver;

  readonly calmMotion = signal<boolean>(this.loadCalmMotion());

  private loadCalmMotion(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem('vs_calm_motion') === 'true';
  }

  init(progressEl?: HTMLElement, headerEl?: HTMLElement) {
    if (typeof window === 'undefined') return;
    this.progressEl = progressEl;
    this.headerEl = headerEl;
    this.applyMotionClass();
    this.restartEngine();
  }

  toggleCalmMotion() {
    const next = !this.calmMotion();
    this.calmMotion.set(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('vs_calm_motion', String(next));
    }
    this.applyMotionClass();
    this.restartEngine();
  }

  private applyMotionClass() {
    document.documentElement.classList.toggle('calm-motion', this.calmMotion());
  }

  private restartEngine() {
    this.destroy();

    if (this.calmMotion()) {
      this.clearParallax();
      this.ngZone.runOutsideAngular(() => {
        window.addEventListener('scroll', this.handleNativeScroll, { passive: true });
      });
      this.updateChrome(window.scrollY || 0);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.lenis = new Lenis({
        lerp: 0.075,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.4,
        syncTouch: false
      });

      this.collectParallaxItems();
      this.updateChrome(this.lenis.scroll);
      this.applyParallax(this.lenis.scroll);

      this.lenis.on('scroll', (instance: Lenis) => {
        this.updateChrome(instance.scroll);
        this.applyParallax(instance.scroll);
      });

      const raf = (time: number) => {
        this.lenis?.raf(time);
        this.rafId = requestAnimationFrame(raf);
      };
      this.rafId = requestAnimationFrame(raf);

      this.mutationObserver = new MutationObserver(() => {
        if (this.scanRafId !== undefined) return;
        this.scanRafId = requestAnimationFrame(() => {
          this.scanRafId = undefined;
          this.collectParallaxItems();
          this.applyParallax(this.lenis?.scroll ?? window.scrollY ?? 0);
        });
      });
      this.mutationObserver.observe(document.body, { childList: true, subtree: true });

      document.addEventListener('click', this.handleAnchorClick, { passive: false });
      window.addEventListener('resize', this.handleResize, { passive: true });
    });
  }

  scrollTo(target: string | number | HTMLElement, offset = -84) {
    if (this.lenis) {
      this.lenis.scrollTo(target, {
        offset: typeof target === 'number' ? 0 : offset,
        duration: 1.15,
        easing: (t: number) => 1 - Math.pow(1 - t, 4)
      });
      return;
    }

    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: this.calmMotion() ? 'auto' : 'smooth' });
      return;
    }

    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: Math.max(0, top), behavior: this.calmMotion() ? 'auto' : 'smooth' });
    }
  }

  scrollToTopImmediate() {
    if (this.lenis) {
      this.lenis.scrollTo(0, { immediate: true });
      this.updateChrome(0);
    } else {
      window.scrollTo(0, 0);
      this.updateChrome(0);
    }
    requestAnimationFrame(() => {
      this.collectParallaxItems();
      this.applyParallax(0);
    });
  }

  stop() {
    this.lenis?.stop();
  }

  start() {
    this.lenis?.start();
  }

  refresh() {
    this.lenis?.resize();
    this.collectParallaxItems();
    this.applyParallax(this.lenis?.scroll ?? window.scrollY ?? 0);
  }

  private collectParallaxItems() {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
    const scrollY = this.lenis?.scroll ?? window.scrollY ?? 0;

    // Reset transform before measuring to avoid cumulative drift
    for (const el of nodes) {
      el.style.transform = '';
    }

    this.parallaxItems = nodes.map(el => {
      const speed = parseFloat(el.dataset['parallax'] || '0');
      const rect = el.getBoundingClientRect();
      return {
        el,
        speed,
        baseOffset: rect.top + scrollY
      };
    });
  }

  private applyParallax(scrollY: number) {
    if (this.parallaxItems.length === 0) return;
    const vh = window.innerHeight;
    for (const item of this.parallaxItems) {
      const centerDelta = item.baseOffset - scrollY - vh * 0.35;
      const shift = Math.max(-52, Math.min(52, -centerDelta * item.speed));
      item.el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
    }
  }

  private clearParallax() {
    for (const item of this.parallaxItems) {
      item.el.style.transform = '';
    }
    this.parallaxItems = [];
  }

  private updateChrome(scrollY: number) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (this.progressEl) {
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      this.progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (this.headerEl) {
      const shouldBeScrolled = scrollY > 24;
      if (shouldBeScrolled !== this.isHeaderScrolled) {
        this.isHeaderScrolled = shouldBeScrolled;
        this.headerEl.classList.toggle('scrolled', shouldBeScrolled);
      }
    }
  }

  private handleNativeScroll = () => {
    this.updateChrome(window.scrollY || 0);
  };

  private handleResize = () => {
    this.lenis?.resize();
    this.collectParallaxItems();
    this.applyParallax(this.lenis?.scroll ?? window.scrollY ?? 0);
  };

  private handleAnchorClick = (event: MouseEvent) => {
    const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;
    event.preventDefault();
    this.scrollTo(target, -84);
  };

  destroy() {
    if (this.rafId !== undefined) {
      cancelAnimationFrame(this.rafId);
      this.rafId = undefined;
    }
    if (this.scanRafId !== undefined) {
      cancelAnimationFrame(this.scanRafId);
      this.scanRafId = undefined;
    }
    this.mutationObserver?.disconnect();
    this.mutationObserver = undefined;
    this.lenis?.destroy();
    this.lenis = undefined;
    document.removeEventListener('click', this.handleAnchorClick);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('scroll', this.handleNativeScroll);
  }

  ngOnDestroy() {
    this.destroy();
  }
}
