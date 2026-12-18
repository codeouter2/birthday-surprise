import { Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step8-proposal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step8-proposal.component.html',
  styleUrls: ['./step8-proposal.component.css']
})
export class Step8ProposalComponent implements OnDestroy {
  @Input() config: any;
  @Input() isMuted = false;
  @Output() celebrate = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();
  @Output() voiceNotePlaying = new EventEmitter<void>();
  @Output() voiceNoteStopped = new EventEmitter<void>();

  @ViewChild('voiceAudio') voiceAudioRef?: ElementRef<HTMLAudioElement>;

  proposalStep = 1;
  hasAccepted = false;
  launching = false;
  sceneStarted = false;
  walkFinished = false;
  countdown = 5;
  voicePlaying = false;
  voiceScreen = false;
  deliveryReady = false;
  voiceNoteError = '';
  private countdownTimer: ReturnType<typeof setInterval> | null = null;

  get voiceNoteUrl(): string { return typeof this.config?.voiceNoteUrl === 'string' ? this.config.voiceNoteUrl.trim() : ''; }

  get boyName(): string { return String(this.config?.boyName || 'Boy').trim() || 'Boy'; }
  get girlName(): string { return String(this.config?.girlName || 'Girl').trim() || 'Girl'; }

  openGift(): void {
    if (this.launching || this.proposalStep !== 1) return;
    this.launching = true;
  }

  finishGiftLaunch(): void {
    if (!this.launching) return;
    this.launching = false;
    this.proposalStep = 2;
    this.countdown = 5;
    this.countdownTimer = setInterval(() => {
      this.countdown = Math.max(0, this.countdown - 1);
      if (this.countdown === 0) this.clearCountdown();
    }, 1000);
    this.celebrate.emit();
  }

  ngOnDestroy(): void {
    this.stopVoiceNote();
    this.clearCountdown();
  }

  private clearCountdown(): void {
    if (this.countdownTimer !== null) clearInterval(this.countdownTimer);
    this.countdownTimer = null;
  }

  startScene(): void {
    if (this.countdown !== 0) return;
    this.sceneStarted = true;
  }

  finishWalk(): void {
    this.walkFinished = true;
  }

  kneel(): void {
    if (!this.walkFinished) return;
    this.proposalStep = 3;
  }

  accept(): void {
    this.hasAccepted = true;
    this.celebrate.emit();
  }

  finishDelivery(): void {
    this.deliveryReady = true;
  }

  toggleVoiceNote(): void {
    const audio = this.voiceAudioRef?.nativeElement;
    if (!audio || !this.hasAccepted || !this.deliveryReady) return;
    this.voiceNoteError = '';
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (audio.ended) audio.currentTime = 0;
    audio.play().catch(() => this.onVoicePlaybackError());
  }

  onVoicePlaybackStarted(): void {
    this.voiceNoteError = '';
    if (!this.voicePlaying) {
      this.voicePlaying = true;
      this.voiceNotePlaying.emit();
    }
  }

  onVoicePlaybackStopped(): void {
    if (!this.voicePlaying) return;
    this.voicePlaying = false;
    this.voiceNoteStopped.emit();
  }

  onVoicePlaybackError(): void {
    this.voiceNoteError = 'The voice note could not play. Tap the gift to try again.';
    this.onVoicePlaybackStopped();
  }

  private stopVoiceNote(): void {
    this.voiceAudioRef?.nativeElement.pause();
    this.onVoicePlaybackStopped();
  }

  continueSurprise(): void {
    if (this.hasAccepted && this.voiceNoteUrl && !this.voiceScreen) {
      this.voiceScreen = true;
      return;
    }
    this.stopVoiceNote();
    this.next.emit();
  }
}