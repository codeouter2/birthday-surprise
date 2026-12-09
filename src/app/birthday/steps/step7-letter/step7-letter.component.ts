import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step7-letter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step7-letter.component.html',
  styleUrls: ['./step7-letter.component.css']
})
export class Step7LetterComponent implements OnDestroy {
  @Input() config: any;
  @Output() next = new EventEmitter<void>();

  isEnvelopeOpened = false;
  showFullPaper = false;
  typedText = '';
  isTyping = false;

  private typingInterval: any;
  private envelopeTimeout: any;

  openEnvelope(): void {
    if (this.isEnvelopeOpened) return;
    this.isEnvelopeOpened = true;
    this.envelopeTimeout = setTimeout(() => {
      this.showFullPaper = true;
      this.startTypewriter();
    }, 900);
  }

  private startTypewriter(): void {
    const fullText: string = this.config?.letterContent || '';
    const speed = Math.max(10, Number(this.config?.typingSpeedMs) || 35);
    let idx = 0;
    this.typedText = '';
    this.isTyping = true;

    this.typingInterval = setInterval(() => {
      if (idx < fullText.length) {
        this.typedText += fullText.charAt(idx);
        idx++;
      } else {
        clearInterval(this.typingInterval);
        this.isTyping = false;
      }
    }, speed);
  }

  showFullLetter(): void {
    if (this.typingInterval) {
      clearInterval(this.typingInterval);
      this.typingInterval = undefined;
    }
    this.typedText = this.config?.letterContent || '';
    this.isTyping = false;
  }

  ngOnDestroy(): void {
    if (this.typingInterval) {
      clearInterval(this.typingInterval);
    }
    if (this.envelopeTimeout) {
      clearTimeout(this.envelopeTimeout);
    }
  }
}
