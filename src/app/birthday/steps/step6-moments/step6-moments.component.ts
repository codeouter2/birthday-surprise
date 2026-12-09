import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface MomentPhotoItem {
  url: string;
  caption: string;
  tag?: string;
}

const PHOTO_DISPLAY_MS = 2_000;
const PHOTO_TRANSITION_MS = 440;

@Component({
  selector: 'app-step6-moments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step6-moments.component.html',
  styleUrl: './step6-moments.component.css'
})
export class Step6MomentsComponent implements OnChanges, OnDestroy {
  @Input() config: any;
  @Output() next = new EventEmitter<void>();

  currentPhotoIndex = 0;
  isAnimating = false;

  private animTimer: ReturnType<typeof setTimeout> | null = null;
  private revealTimer: ReturnType<typeof setTimeout> | null = null;
  private advanceTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly accentPalette = [
    '#ff0055',
    '#9d4edd',
    '#f59e0b',
    '#06b6d4',
    '#ec4899',
    '#10b981'
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['config']) return;
    this.clearTransition();
    this.currentPhotoIndex = 0;
    this.scheduleNextPhoto();
  }

  ngOnDestroy(): void {
    this.clearTransition();
    if (this.advanceTimer !== null) clearTimeout(this.advanceTimer);
  }

  get photos(): MomentPhotoItem[] {
    return Array.isArray(this.config?.photos) ? this.config.photos : [];
  }

  get activeAccent(): string {
    return this.accentPalette[this.currentPhotoIndex % this.accentPalette.length];
  }

  nextPhoto(): void {
    if (this.photos.length <= 1) return;
    this.selectPhoto((this.currentPhotoIndex + 1) % this.photos.length);
  }

  prevPhoto(): void {
    if (this.photos.length <= 1) return;
    const prev = (this.currentPhotoIndex - 1 + this.photos.length) % this.photos.length;
    this.selectPhoto(prev);
  }

  selectPhoto(index: number): void {
    if (!this.photos.length || index < 0 || index >= this.photos.length) return;
    if (this.isAnimating || index === this.currentPhotoIndex) return;

    if (this.advanceTimer !== null) clearTimeout(this.advanceTimer);
    this.advanceTimer = null;

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.currentPhotoIndex = index;
      this.scheduleNextPhoto();
      return;
    }

    this.isAnimating = true;
    this.animTimer = setTimeout(() => {
      this.currentPhotoIndex = index;
      this.animTimer = null;
    }, PHOTO_TRANSITION_MS / 2);

    this.revealTimer = setTimeout(() => {
      this.isAnimating = false;
      this.revealTimer = null;
      this.scheduleNextPhoto();
    }, PHOTO_TRANSITION_MS);
  }

  private scheduleNextPhoto(): void {
    if (this.advanceTimer !== null) clearTimeout(this.advanceTimer);
    this.advanceTimer = null;
    if (this.photos.length <= 1) return;

    this.advanceTimer = setTimeout(() => {
      this.advanceTimer = null;
      this.nextPhoto();
    }, PHOTO_DISPLAY_MS);
  }

  private clearTransition(): void {
    if (this.animTimer !== null) clearTimeout(this.animTimer);
    if (this.revealTimer !== null) clearTimeout(this.revealTimer);
    this.animTimer = null;
    this.revealTimer = null;
    this.isAnimating = false;
  }
}
