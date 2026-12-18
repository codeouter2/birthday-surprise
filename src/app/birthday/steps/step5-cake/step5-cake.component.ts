import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step5-cake',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step5-cake.component.html',
  styleUrl: './step5-cake.component.css'
})
export class Step5CakeComponent implements OnChanges, OnDestroy {
  @Input() config: any;
  @Input() isCandleBlown = false;
  @Input() birthdaySongUrl?: string;
  @Input() fallbackSongUrl?: string;
  @Input() isMuted = false;

  @Output() blowCandle = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();

  stage: 'intro' | 'cake' | 'cutting' | 'cut' | 'message' = 'intro';

  private hbdAudio: HTMLAudioElement | null = null;
  private hasTriggeredSong = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isCandleBlown'] && this.isCandleBlown && !this.hasTriggeredSong) {
      this.hasTriggeredSong = true;
      this.playHappyBirthdaySong();
    }

    if (changes['isMuted'] && this.hbdAudio) {
      this.hbdAudio.muted = this.isMuted;
      if (!this.isMuted && this.isCandleBlown && this.hbdAudio.paused) {
        this.hbdAudio.play().catch(() => {});
      }
    }
  }

  ngOnDestroy(): void {
    this.stopHappyBirthdaySong();
  }

  showCake(): void {
    this.stage = 'cake';
  }

  onCakeTap(): void {
    if (this.stage !== 'cake') return;
    this.stage = 'cutting';
    if (!this.isCandleBlown) {
      this.hasTriggeredSong = true;
      this.playHappyBirthdaySong();
    }
    this.blowCandle.emit();
  }

  finishCut(): void {
    if (this.stage === 'cutting') this.stage = 'cut';
  }

  showCelebration(): void {
    if (this.stage === 'cut') this.stage = 'message';
  }

  playHappyBirthdaySong(): void {
    if (this.isMuted) return;

    const src = this.birthdaySongUrl || this.fallbackSongUrl;
    if (!src) return;

    this.stopHappyBirthdaySong();
    this.hbdAudio = new Audio(src);
    this.hbdAudio.volume = 0.75;
    this.hbdAudio.loop = true;
    this.hbdAudio.muted = this.isMuted;
    this.hbdAudio.play().catch((err) => {
      console.warn('Happy Birthday audio playback blocked or unavailable:', err);
    });
  }

  private stopHappyBirthdaySong(): void {
    if (this.hbdAudio) {
      this.hbdAudio.pause();
      this.hbdAudio.currentTime = 0;
      this.hbdAudio = null;
    }
  }
}