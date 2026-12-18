import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { STEP6_MOMENTS_CONFIG } from '../../config/step6-moments.config';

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
export class Step6MomentsComponent implements OnChanges {
  @Input() config: any;
  @Output() next = new EventEmitter<void>();

  stage: 'heart' | 'intro' | 'tree' = 'heart';
  bookOpened = false;
  photos: MomentPhotoItem[] = [];
  photoPositions: Array<{ left: number; top: number }> = [];
  viewedPhotos = new Set<number>();
  selectedPhoto: MomentPhotoItem | null = null;
  dragging = false;
  swipeProgress = 0;

  private swipeStartX = 0;
  private swipeTravel = 1;
  private photoTrigger: HTMLButtonElement | null = null;

  @ViewChild('photoClose') set photoClose(button: ElementRef<HTMLButtonElement> | undefined) {
    button?.nativeElement.focus();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['config']) return;
    const configured = this.config?.photos;
    this.photos = (Array.isArray(configured) ? configured : STEP6_MOMENTS_CONFIG.photos).slice(0, 15);
    this.selectedPhoto = null;
    this.viewedPhotos.clear();
    this.positionPhotos();
  }

  get introSubtitle(): string {
    const subtitle = this.config?.subtitle;
    return subtitle === 'Tap the photo frame to flip through memories'
      ? 'Discover the memories hanging on our tree.'
      : subtitle || 'Discover the memories hanging on our tree.';
  }

  get viewedCount(): number { return this.viewedPhotos.size; }
  get allViewed(): boolean { return this.viewedCount === this.photos.length; }

  openIntro(): void {
    if (this.stage === 'heart') this.stage = 'intro';
  }

  openBook(): void {
    this.bookOpened = true;
  }

  startSwipe(event: PointerEvent): void {
    const button = event.currentTarget as HTMLButtonElement;
    this.swipeStartX = event.clientX;
    this.swipeTravel = Math.max(1, button.clientWidth - 52);
    this.dragging = true;
    button.setPointerCapture(event.pointerId);
  }

  moveSwipe(event: PointerEvent): void {
    if (!this.dragging) return;
    this.swipeProgress = Math.min(100, Math.max(0, (event.clientX - this.swipeStartX) / this.swipeTravel * 100));
  }

  finishSwipe(event: PointerEvent): void {
    if (!this.dragging) return;
    this.moveSwipe(event);
    const tapped = Math.abs(event.clientX - this.swipeStartX) < 5;
    if (this.swipeProgress >= 90 || tapped) {
      this.dragging = false;
      this.stage = 'tree';
      return;
    }
    this.cancelSwipe();
  }

  cancelSwipe(): void {
    this.dragging = false;
    this.swipeProgress = 0;
  }

  onSwipeClick(event: MouseEvent): void {
    if (event.detail === 0 && this.stage === 'intro') this.stage = 'tree';
  }

  openPhoto(index: number, event: MouseEvent): void {
    const photo = this.photos[index];
    if (!photo) return;
    this.photoTrigger = event.currentTarget as HTMLButtonElement;
    this.selectedPhoto = photo;
    this.viewedPhotos.add(index);
  }

  closePhoto(): void {
    this.selectedPhoto = null;
    const trigger = this.photoTrigger;
    this.photoTrigger = null;
    if (trigger) requestAnimationFrame(() => trigger.focus());
  }

  private positionPhotos(): void {
    const count = this.photos.length;
    this.photoPositions = [];
    if (!count) return;

    if (count <= 4) {
      const positions = [
        { left: 27, top: 25 },
        { left: 72, top: 25 },
        { left: 48, top: 49 },
        { left: 76, top: 57 }
      ];
      this.photoPositions = positions.slice(0, count);
      if (count === 1) this.photoPositions[0] = { left: 50, top: 33 };
      return;
    }

    const rows = Math.ceil(count / 4);
    let remaining = count;
    for (let row = 0; row < rows; row++) {
      const rowCount = Math.ceil(remaining / (rows - row));
      const top = [12, 29, 46, 63][row];
      for (let column = 0; column < rowCount; column++) {
        this.photoPositions.push({ left: 13 + (column + .5) * 74 / rowCount, top });
      }
      remaining -= rowCount;
    }
  }
}