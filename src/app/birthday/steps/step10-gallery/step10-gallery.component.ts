import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step10-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step10-gallery.component.html',
  styleUrls: ['./step10-gallery.component.css']
})
export class Step10GalleryComponent {
  @Input() config: any;
  @Input() meta: any;
  @Input() gallerySongUrl = '';
  @Output() galleryOpened = new EventEmitter<void>();
  @Output() galleryClosed = new EventEmitter<void>();

  @ViewChild('galleryAudio') galleryAudioRef!: ElementRef<HTMLAudioElement>;

  isModalOpen = false;
  currentIndex = 0;

  openModal(): void {
    this.isModalOpen = true;
    this.currentIndex = 0;
    this.galleryOpened.emit();
    setTimeout(() => {
      this.galleryAudioRef?.nativeElement?.play().catch(() => {});
    }, 100);
  }

  closeModal(): void {
    this.isModalOpen = false;
    if (this.galleryAudioRef?.nativeElement) {
      this.galleryAudioRef.nativeElement.pause();
    }
    this.galleryClosed.emit();
  }

  prevPhoto(): void {
    const len = this.config?.galleryPhotos?.length || 1;
    this.currentIndex = (this.currentIndex - 1 + len) % len;
  }

  nextPhoto(): void {
    const len = this.config?.galleryPhotos?.length || 1;
    this.currentIndex = (this.currentIndex + 1) % len;
  }
}