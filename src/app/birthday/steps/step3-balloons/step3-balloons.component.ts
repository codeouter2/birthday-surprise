import {
  Component,
  EventEmitter,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  SimpleChanges
} from '@angular/core';
import { CommonModule } from '@angular/common';

interface RisingBalloonItem {
  index: number;
  word: string;
  description: string;
  color: string;
  knotColor: string;
  threadColor: string;
  leftPercent: number;
  bottomPx: number;
  speedPxPerSec: number;
  swayAmpPx: number;
  swayFreq: number;
  swayPhase: number;
  swayOffsetPx: number;
  tiltDeg: number;
  popped: boolean;
}

@Component({
  selector: 'app-step3-balloons',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step3-balloons.component.html',
  styleUrl: './step3-balloons.component.css'
})
export class Step3BalloonsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() config: any;
  @Input() popSoundUrl?: string;
  @Input() isMuted = false;

  @Output() burst = new EventEmitter<{ x: number; y: number; colors: string[]; count: number }>();
  @Output() next = new EventEmitter<void>();

  balloons: RisingBalloonItem[] = [];
  poppedCount = 0;
  activeLetter: RisingBalloonItem | null = null;
  pendingLetter: RisingBalloonItem | null = null;
  private revealTimer: ReturnType<typeof setTimeout> | null = null;
  letterOriginX = 0;
  letterOriginY = 0;

  @ViewChild('letterClose') set letterClose(button: ElementRef<HTMLButtonElement> | undefined) {
    button?.nativeElement.focus();
  }

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;

  ngOnInit(): void {
    this.setupBalloons();
    this.startRisingLoop();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && !changes['config'].firstChange) {
      this.setupBalloons();
    }
  }

  ngOnDestroy(): void {
    this.cancelPendingLetter();
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  trackByIndex(_index: number, item: RisingBalloonItem): number {
    return item.index;
  }

  private setupBalloons(): void {
    this.cancelPendingLetter();
    const items = this.config?.balloons ?? [];
    const total = items.length || 1;

    this.balloons = items.map((item: any, idx: number) => {
      const lanePercent = 8 + ((idx + 0.5) / total) * 84;
      return {
        index: idx,
        word: item.word,
        description: item.description,
        color: item.color,
        knotColor: item.knotColor,
        threadColor: item.threadColor || item.knotColor,
        leftPercent: lanePercent,
        bottomPx: -230 - idx * 145,
        speedPxPerSec: 66 + (idx % 3) * 12,
        swayAmpPx: 18 + (idx % 3) * 7,
        swayFreq: 1.3 + (idx % 3) * 0.25,
        swayPhase: idx * 1.2,
        swayOffsetPx: 0,
        tiltDeg: 0,
        popped: false
      };
    });

    this.poppedCount = 0;
    this.activeLetter = null;
  }

  private startRisingLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.elapsed += dt;

      if (this.elapsed < 1.1) {
        this.rafId = requestAnimationFrame(frame);
        return;
      }

      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      const topLimit = vh + 110;
      const bottomReset = -250;

      for (const b of this.balloons) {
        if (b.popped || this.activeLetter || this.pendingLetter) continue;

        b.bottomPx += b.speedPxPerSec * dt;
        const wave = Math.sin(this.elapsed * b.swayFreq + b.swayPhase);
        b.swayOffsetPx = wave * b.swayAmpPx;
        b.tiltDeg = wave * 5;

        // Missed balloon goes up and comes back again from the bottom of the screen
        if (b.bottomPx > topLimit) {
          b.bottomPx = bottomReset;
        }
      }

      this.rafId = requestAnimationFrame(frame);
    };

    this.rafId = requestAnimationFrame(frame);
  }

  pop(index: number, event: MouseEvent): void {
    const target = this.balloons[index];
    if (!target || target.popped || this.activeLetter || this.pendingLetter) return;

    target.popped = true;
    this.poppedCount = this.balloons.filter((b) => b.popped).length;

    this.playPopSound();

    const rect = (event.currentTarget as HTMLElement | null)?.getBoundingClientRect();
    const x = event.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
    const y = event.clientY || (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);

    this.letterOriginX = x - window.innerWidth / 2;
    this.letterOriginY = y - window.innerHeight / 2;
    this.pendingLetter = target;

    this.burst.emit({
      x,
      y,
      colors: [target.color, target.knotColor, '#ffd166', '#ffffff'],
      count: 30
    });

    this.revealTimer = setTimeout(() => {
      this.activeLetter = this.pendingLetter;
      this.pendingLetter = null;
      this.revealTimer = null;
    }, 1000);
  }

  private cancelPendingLetter(): void {
    if (this.revealTimer !== null) clearTimeout(this.revealTimer);
    this.revealTimer = null;
    this.pendingLetter = null;
  }

  closeLetter(): void {
    this.activeLetter = null;
  }

  private playPopSound(): void {
    if (this.isMuted || !this.popSoundUrl) return;
    try {
      const audio = new Audio(this.popSoundUrl);
      audio.volume = 0.55;
      audio.play().catch(() => {});
    } catch {
      // Ignore if audio is unavailable
    }
  }
}