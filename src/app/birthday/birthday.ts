import { Component, Input, ElementRef, HostListener, ViewChild, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BIRTHDAY_CONFIG } from './config';

import { Step1PasscodeComponent } from './steps/step1-passcode/step1-passcode.component';
import { Step2GreetingComponent } from './steps/step2-greeting/step2-greeting.component';
import { Step3BalloonsComponent } from './steps/step3-balloons/step3-balloons.component';
import { Step4BouquetComponent } from './steps/step4-bouquet/step4-bouquet.component';
import { Step5CakeComponent } from './steps/step5-cake/step5-cake.component';
import { Step6MomentsComponent } from './steps/step6-moments/step6-moments.component';
import { Step7LetterComponent } from './steps/step7-letter/step7-letter.component';
import { Step8ProposalComponent } from './steps/step8-proposal/step8-proposal.component';
import { Step9CouponsComponent } from './steps/step9-coupons/step9-coupons.component';
import { Step10GalleryComponent } from './steps/step10-gallery/step10-gallery.component';
import { Step11ScratchComponent } from './steps/step11-scratch/step11-scratch.component';
import { Step12PuzzleComponent } from './steps/step12-puzzle/step12-puzzle.component';

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  tx: string;
  ty: string;
  color: string;
  emoji?: string;
}

@Component({
  selector: 'app-birthday',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    Step1PasscodeComponent,
    Step2GreetingComponent,
    Step3BalloonsComponent,
    Step4BouquetComponent,
    Step5CakeComponent,
    Step6MomentsComponent,
    Step7LetterComponent,
    Step8ProposalComponent,
    Step9CouponsComponent,
    Step10GalleryComponent,
    Step11ScratchComponent,
    Step12PuzzleComponent
  ],
  templateUrl: './birthday.html',
  styleUrls: ['./birthday.css']
})
export class BirthdayComponent {
  @Input() config = BIRTHDAY_CONFIG;
  @Input() currentStep = 1;
  @Input() enabledSteps: number[] = [1,2,3,4,5,6,7,8,9,10,11,12];
  advance(): void { this.currentStep = this.enabledSteps.find(n => n > this.currentStep) ?? 13; }

  // Audio State
  isMuted = false;
  activeTrack: 'bg' | 'hbd' | 'gallery' | 'voice' = 'bg';
  private failedBackgroundMusicUrl = '';
  private backgroundPlaybackRequested = false;

  // Step 5: Cake State
  isCandleBlown = false;

  // Burst Particles
  burstParticles: BurstParticle[] = [];
  private particleIdCounter = 0;

  @ViewChild('bgMusic') bgMusicRef!: ElementRef<HTMLAudioElement>;
  @ViewChild('hbdSong') hbdSongRef!: ElementRef<HTMLAudioElement>;

  get backgroundMusicUrl(): string {
    const customUrl = this.config.step1Passcode.backgroundMusicUrl;
    return typeof customUrl === 'string' && customUrl.trim() && customUrl.trim() !== this.failedBackgroundMusicUrl
      ? customUrl.trim()
      : this.config.audio.backgroundMusicUrl;
  }

  fallbackBackgroundMusic(): void {
    const audio = this.bgMusicRef?.nativeElement;
    const failedUrl = audio?.getAttribute('src');
    if (!audio || !failedUrl || failedUrl === this.config.audio.backgroundMusicUrl) return;
    this.failedBackgroundMusicUrl = failedUrl;
    audio.src = this.config.audio.backgroundMusicUrl;
    if (this.backgroundPlaybackRequested && this.activeTrack === 'bg' && !this.isMuted) {
      this.playAudio(this.bgMusicRef);
    }
  }

  toggleMute(): void {
    this.isMuted = !this.isMuted;
    if (this.bgMusicRef?.nativeElement) {
      this.bgMusicRef.nativeElement.muted = this.isMuted;
    }
    if (this.hbdSongRef?.nativeElement) {
      this.hbdSongRef.nativeElement.muted = this.isMuted;
    }
    if (!this.isMuted) {
      if (this.activeTrack === 'bg') this.playAudio(this.bgMusicRef);
      if (this.activeTrack === 'hbd') this.playAudio(this.hbdSongRef);
    }
  }

  private playAudio(ref?: ElementRef<HTMLAudioElement>): void {
    if (!ref?.nativeElement) return;
    if (ref === this.bgMusicRef) this.backgroundPlaybackRequested = true;
    ref.nativeElement.loop = true;
    ref.nativeElement.muted = this.isMuted;
    ref.nativeElement.play().catch(() => {});
  }

  @HostListener('click')
  resumeBackgroundOnInteraction(): void {
    if (this.currentStep <= 1 || this.isMuted || this.activeTrack !== 'bg') return;
    if (this.bgMusicRef?.nativeElement.paused) this.playAudio(this.bgMusicRef);
  }

  restartBackgroundMusic(): void {
    if (this.backgroundPlaybackRequested && this.activeTrack === 'bg' && !this.isMuted) {
      this.playAudio(this.bgMusicRef);
    }
  }

  private pauseAudio(ref?: ElementRef<HTMLAudioElement>): void {
    if (ref?.nativeElement) {
      ref.nativeElement.pause();
    }
  }

  onPasscodeUnlocked(): void {
    this.advance();
    this.activeTrack = 'bg';
    this.playAudio(this.bgMusicRef);
  }

  fallbackBirthdaySong(): void {
    const audio = this.hbdSongRef?.nativeElement;
    if (!audio) return;
    if (this.activeTrack === 'hbd') {
      this.activeTrack = 'bg';
      this.playAudio(this.bgMusicRef);
    }
    if (audio.getAttribute('src') === '/hbd.mp3') return;
    this.config.step5Cake.songUrl = '/hbd.mp3';
    audio.src = '/hbd.mp3';
    if (this.currentStep === 5 && this.isCandleBlown) this.playAudio(this.hbdSongRef);
  }

  goToBalloonScreen(): void {
    this.advance();
  }

  afterBalloonsNext(): void {
    this.advance();
  }

  afterBouquetNext(): void {
    this.advance();
  }

  blowOutCandle(): void {
    if (this.isCandleBlown) return;
    this.isCandleBlown = true;
    this.playAudio(this.hbdSongRef);

    this.spawnCelebrationBurst(
      window.innerWidth / 2,
      window.innerHeight * 0.35,
      ['#ff0055', '#ffd700', '#00f5d4', '#ff85a1'],
      36
    );
  }

  onBirthdaySongPlaying(): void {
    if (this.currentStep !== 5 || !this.isCandleBlown) {
      this.pauseAudio(this.hbdSongRef);
      return;
    }
    this.activeTrack = 'hbd';
    this.pauseAudio(this.bgMusicRef);
  }

  afterCakeNext(): void {
    this.pauseAudio(this.hbdSongRef);
    this.activeTrack = 'bg';
    this.playAudio(this.bgMusicRef);

    this.advance();
  }

  goToLetterScreen(): void {
    this.advance();
  }

  afterLetterNext(): void {
    this.advance();
  }

  onVoiceNotePlaying(): void {
    if (this.currentStep !== 8) return;
    this.activeTrack = 'voice';
    this.pauseAudio(this.bgMusicRef);
  }

  onVoiceNoteStopped(): void {
    if (this.activeTrack !== 'voice') return;
    this.activeTrack = 'bg';
    this.playAudio(this.bgMusicRef);
  }

  afterProposalNext(): void {
    this.onVoiceNoteStopped();
    this.advance();
  }

  goToFinalScreen(): void {
    this.advance();
  }

  onGalleryPlaying(): void {
    this.pauseAudio(this.bgMusicRef);
    this.activeTrack = 'gallery';
  }

  onGalleryClosed(): void {
    this.activeTrack = 'bg';
    this.playAudio(this.bgMusicRef);
  }

  triggerFlowerConfetti(): void {
    this.spawnCelebrationBurst(
      window.innerWidth / 2,
      window.innerHeight / 2,
      ['#ff0055', '#ff85a1', '#ffd700', '#ffb3c1'],
      28
    );
  }

  spawnCelebrationBurst(x: number, y: number, colors: string[], count = 20): void {
    const emojis = ['✨', '💖', '🎉', '🌸', '🎊'];
    const newParticles: BurstParticle[] = [];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const velocity = 65 + Math.random() * 105;
      const tx = `${Math.cos(angle) * velocity}px`;
      const ty = `${Math.sin(angle) * velocity - 30}px`;

      newParticles.push({
        id: ++this.particleIdCounter,
        x,
        y,
        tx,
        ty,
        color: colors[i % colors.length],
        emoji: i % 4 === 0 ? emojis[i % emojis.length] : undefined
      });
    }

    this.burstParticles.push(...newParticles);
    setTimeout(() => {
      const ids = new Set(newParticles.map(p => p.id));
      this.burstParticles = this.burstParticles.filter(p => !ids.has(p.id));
    }, 950);
  }
}
