import { AfterViewInit, Directive, ElementRef, inject, Input, OnDestroy } from '@angular/core';

@Directive({
  selector: '[appReveal]',
  standalone: true
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  @Input() appReveal: 'up' | 'fade' | 'left' | 'right' | 'scale' = 'up';
  @Input() revealDelay = 0;

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: IntersectionObserver;
  private cleanupTimer?: ReturnType<typeof setTimeout>;

  ngAfterViewInit() {
    const node = this.el.nativeElement;
    node.classList.add('reveal', `reveal-${this.appReveal || 'up'}`);
    if (this.revealDelay > 0) {
      node.style.transitionDelay = `${this.revealDelay}ms`;
    }

    const calmMotion = document.documentElement.classList.contains('calm-motion');
    if (calmMotion || typeof IntersectionObserver === 'undefined') {
      node.classList.add('is-visible');
      return;
    }

    this.observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            node.style.willChange = 'opacity, transform';
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                node.classList.add('is-visible');
              });
            });
            this.cleanupTimer = setTimeout(() => {
              node.style.willChange = 'auto';
              node.style.transitionDelay = '';
            }, 1100 + this.revealDelay);
            this.observer?.unobserve(node);
          }
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px -18px 0px' }
    );

    this.observer.observe(node);
  }

  ngOnDestroy() {
    this.observer?.disconnect();
    if (this.cleanupTimer) clearTimeout(this.cleanupTimer);
  }
}
