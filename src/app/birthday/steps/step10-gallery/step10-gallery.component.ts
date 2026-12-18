import { Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { STEP10_GALLERY_CONFIG } from '../../config/step10-gallery.config';

@Component({
  selector: 'app-step10-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step10-gallery.component.html',
  styleUrls: ['./step10-gallery.component.css']
})
export class Step10GalleryComponent implements OnChanges, OnDestroy {
  @Input() config: any;
  @Input() meta: any;
  @Input() gallerySongUrl = '';
  @Input() isMuted = false;
  @Input() hasNextStep = false;
  @Output() next = new EventEmitter<void>();
  @Output() galleryOpened = new EventEmitter<void>();
  @Output() galleryClosed = new EventEmitter<void>();
  @Output() galleryPlaying = new EventEmitter<void>();
  @Output() galleryMusicUnavailable = new EventEmitter<void>();

  @ViewChild('galleryAudio') galleryAudioRef!: ElementRef<HTMLAudioElement>;

  isModalOpen = false;
  introductionOpen = false;
  openingIntroduction = false;
  backgroundImageFailed = false;
  currentIndex = 0;
  isSlideshowPaused = false;
  private slideshowTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isMuted'] && this.galleryAudioRef?.nativeElement) {
      this.galleryAudioRef.nativeElement.muted = this.isMuted;
      if (!this.isMuted && this.isModalOpen && this.galleryAudioRef.nativeElement.paused) this.playGalleryMusic();
    }
    if (!changes['config']) return;
    this.backgroundImageFailed = false;
    const rawPhotos = Array.isArray(this.config?.galleryPhotos) ? this.config.galleryPhotos : [];
    const photos = rawPhotos
      .filter((photo: any) => photo && typeof photo === 'object')
      .map((photo: any) => {
        const rawUrl = typeof photo.url === 'string' ? photo.url.trim() : '';
        const localAsset = rawUrl.match(/^\/?(?:gallery|gallary)(\d+)(?:\.(png|jpe?g))?$/i);
        return {
          ...photo,
          url: localAsset ? `/gallary${localAsset[1]}.${localAsset[2] || 'png'}` : rawUrl,
          caption: typeof photo.caption === 'string' ? photo.caption : ''
        };
      })
      .filter((photo: any) => photo.url.startsWith('/') || /^https?:\/\//i.test(photo.url));

    const defaultPhotos = STEP10_GALLERY_CONFIG.galleryPhotos;
    const requiredPhotos = photos.slice(0, 3);
    for (let index = requiredPhotos.length; index < 3; index++) {
      if (defaultPhotos[index]) requiredPhotos.push({ ...defaultPhotos[index] });
    }
    const extraPhotos = photos.slice(3).filter((photo: any) => !/^\/?(?:gallery|gallary)\d+\.(png|jpe?g)$/i.test(photo.url));
    this.config = { ...(this.config || {}), galleryPhotos: [...requiredPhotos, ...extraPhotos] };
    if (this.isModalOpen) {
      this.currentIndex = Math.min(this.currentIndex, Math.max(0, this.photoCount - 1));
      this.scheduleNextPhoto();
    }
  }

  ngOnDestroy(): void {
    this.stopSlideshowTimer();
    this.galleryAudioRef?.nativeElement.pause();
  }

  get backgroundImageUrl(): string {
    const url = this.config?.backgroundImageUrl;
    return !this.backgroundImageFailed && typeof url === 'string' ? url.trim() : '';
  }

  openIntroduction(): void {
    if (!this.introductionOpen) this.openingIntroduction = true;
  }

  finishIntroduction(): void {
    if (!this.openingIntroduction) return;
    this.openingIntroduction = false;
    this.introductionOpen = true;
  }

  private get photoCount(): number {
    return this.config?.galleryPhotos?.length || 0;
  }

  fallbackPhotoImage(event: Event, index: number): void {
    const image = event.target as HTMLImageElement;
    const fallback = STEP10_GALLERY_CONFIG.galleryPhotos[index % 3]?.url;
    if (fallback && image.src !== new URL(fallback, document.baseURI).href) image.src = fallback;
  }

  fallbackGalleryMusic(event: Event): void {
    const audio = event.target as HTMLAudioElement;
    if (this.isModalOpen) this.galleryMusicUnavailable.emit();
    if (audio.getAttribute('src') === '/song.mp3') return;
    this.gallerySongUrl = '/song.mp3';
    audio.src = this.gallerySongUrl;
    audio.load();
    if (this.isModalOpen) this.playGalleryMusic();
  }

  openModal(): void {
    this.isModalOpen = true;
    this.currentIndex = 0;
    this.isSlideshowPaused = false;
    this.scheduleNextPhoto();
    this.galleryOpened.emit();
    const audio = this.galleryAudioRef?.nativeElement;
    if (audio) {
      audio.currentTime = 0;
      this.playGalleryMusic();
    }
  }

  onGalleryMusicPlaying(): void {
    if (!this.isModalOpen) {
      this.galleryAudioRef?.nativeElement.pause();
      return;
    }
    this.galleryPlaying.emit();
  }

  private playGalleryMusic(): void {
    const audio = this.galleryAudioRef?.nativeElement;
    if (!audio || !this.isModalOpen) return;
    audio.loop = true;
    audio.muted = this.isMuted;
    void audio.play().catch(() => {
      if (this.isModalOpen) this.galleryMusicUnavailable.emit();
    });
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.stopSlideshowTimer();
    if (this.galleryAudioRef?.nativeElement) {
      this.galleryAudioRef.nativeElement.pause();
      this.galleryAudioRef.nativeElement.currentTime = 0;
    }
    this.galleryClosed.emit();
  }

  prevPhoto(): void {
    const len = this.photoCount;
    if (len) this.selectPhoto((this.currentIndex - 1 + len) % len);
  }

  nextPhoto(): void {
    const len = this.photoCount;
    if (len) this.selectPhoto((this.currentIndex + 1) % len);
  }

  selectPhoto(index: number): void {
    this.currentIndex = index;
    this.scheduleNextPhoto();
  }

  toggleSlideshow(): void {
    this.isSlideshowPaused = !this.isSlideshowPaused;
    this.scheduleNextPhoto();
  }

  private scheduleNextPhoto(): void {
    this.stopSlideshowTimer();
    if (!this.isModalOpen || this.isSlideshowPaused || this.photoCount < 2) return;
    this.slideshowTimer = setTimeout(() => this.nextPhoto(), 4_000);
  }

  private stopSlideshowTimer(): void {
    if (this.slideshowTimer === null) return;
    clearTimeout(this.slideshowTimer);
    this.slideshowTimer = null;
  }
}

