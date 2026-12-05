import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface MomentPhotoItem {
  url: string;
  caption: string;
  tag?: string;
}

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
  isAutoPlaying = false;

  private animTimer: ReturnType<typeof setTimeout> | null = null;
  private slideInterval: ReturnType<typeof setInterval> | null = null;

  private readonly accentPalette = [
    '#ff0055',
    '#9d4edd',
    '#f59e0b',
    '#06b6d4',
    '#ec4899',
    '#10b981'
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && !changes['config'].firstChange) {
      this.currentPhotoIndex = 0;
    }
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  get photos(): MomentPhotoItem[] {
    return Array.isArray(this.config?.photos) ? this.config.photos : [];
  }

  get activeAccent(): string {
    return this.accentPalette[this.currentPhotoIndex % this.accentPalette.length];
  }

  getAccentFor(index: number): string {
    return this.accentPalette[index % this.accentPalette.length];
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
    if (index === this.currentPhotoIndex && !this.isAnimating) return;

    this.isAnimating = true;
    if (this.animTimer) clearTimeout(this.animTimer);

    this.animTimer = setTimeout(() => {
      this.currentPhotoIndex = index;
      this.isAnimating = false;
    }, 220);
  }

  toggleSlideshow(): void {
    this.isAutoPlaying = !this.isAutoPlaying;
    if (this.isAutoPlaying) {
      this.startSlideshow();
    } else {
      this.stopSlideshow();
    }
  }

  private startSlideshow(): void {
    this.stopSlideshow();
    if (this.photos.length <= 1) return;
    this.slideInterval = setInterval(() => {
      this.nextPhoto();
    }, 2800);
  }

  private stopSlideshow(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
      this.slideInterval = null;
    }
  }

  private clearTimers(): void {
    if (this.animTimer) {
      clearTimeout(this.animTimer);
      this.animTimer = null;
    }
    this.stopSlideshow();
  }
}