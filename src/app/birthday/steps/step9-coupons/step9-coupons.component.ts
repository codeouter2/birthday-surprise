import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface CouponItem {
  icon: string;
  title: string;
  description: string;
  code: string;
}

export interface Step9CouponsConfig {
  badgeText?: string;
  title?: string;
  subtitle?: string;
  coupons?: CouponItem[];
  nextButtonText?: string;
}

export interface CouponClaimedEvent {
  index: number;
  coupon: CouponItem;
  claimed: boolean;
  x: number;
  y: number;
}

@Component({
  selector: 'app-step9-coupons',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step9-coupons.component.html',
  styleUrl: './step9-coupons.component.css'
})
export class Step9CouponsComponent {
  @Input() config: Step9CouponsConfig = {};
  @Input() recipientName = '';
  @Input() claimed: boolean[] = [];

  @Output() claimedChange = new EventEmitter<boolean[]>();
  @Output() couponClaimed = new EventEmitter<CouponClaimedEvent>();
  @Output() next = new EventEmitter<void>();

  selectedIndex: number | null = null;
  revealX = 0;
  revealY = 0;
  private selectedButterfly: HTMLButtonElement | null = null;

  @ViewChild('couponClose') set couponClose(button: ElementRef<HTMLButtonElement> | undefined) {
    button?.nativeElement.focus();
  }

  get coupons(): CouponItem[] { return this.config?.coupons ?? []; }
  get claimedCount(): number { return this.coupons.filter((_, index) => !!this.claimed[index]).length; }
  get selectedCoupon(): CouponItem | null { return this.selectedIndex === null ? null : this.coupons[this.selectedIndex] ?? null; }
  get butterflySubtitle(): string {
    const subtitle = this.config?.subtitle;
    return !subtitle || subtitle.startsWith('Tap any golden voucher')
      ? 'Tap a butterfly to reveal your love coupon.'
      : subtitle;
  }

  openCoupon(index: number, event: MouseEvent): void {
    if (!this.coupons[index] || this.selectedIndex !== null) return;
    const { x, y } = this.resolveCoordinates(event);
    this.revealX = x - window.innerWidth / 2;
    this.revealY = y - window.innerHeight / 2;
    this.selectedButterfly = event.currentTarget as HTMLButtonElement;
    this.selectedIndex = index;
    if (!this.claimed[index]) this.claim(index, event);
  }

  closeCoupon(): void {
    this.selectedIndex = null;
    const butterfly = this.selectedButterfly;
    this.selectedButterfly = null;
    if (butterfly) requestAnimationFrame(() => butterfly.focus());
  }

  claim(index: number, event?: MouseEvent): void {
    event?.stopPropagation();

    const coupons = this.config?.coupons ?? [];
    if (index < 0 || index >= coupons.length) return;

    const updated = [...(this.claimed ?? [])];
    while (updated.length < coupons.length) {
      updated.push(false);
    }

    // Mark as claimed when clicked
    updated[index] = true;
    this.claimed = updated;
    this.claimedChange.emit(updated);

    const { x, y } = this.resolveCoordinates(event);

    this.couponClaimed.emit({
      index,
      coupon: coupons[index],
      claimed: true,
      x,
      y
    });
  }

  private resolveCoordinates(event?: MouseEvent): { x: number; y: number } {
    if (event && typeof event.clientX === 'number' && typeof event.clientY === 'number' && (event.clientX > 0 || event.clientY > 0)) {
      return { x: event.clientX, y: event.clientY };
    }

    const targetEl = event?.currentTarget as HTMLElement | null;
    if (targetEl && typeof targetEl.getBoundingClientRect === 'function') {
      const rect = targetEl.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    }

    return {
      x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
      y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0
    };
  }
}