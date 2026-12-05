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

  openEnvelope(): void {
    if (this.isEnvelopeOpened) return;
    this.isEnvelopeOpened = true;
    setTimeout(() => {
      this.showFullPaper = true;
      this.startTypewriter();
    }, 900);
  }

  private startTypewriter(): void {
    const fullText: string = this.config?.letterContent || '';
    const speed: number = this.config?.typingSpeedMs || 35;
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

  ngOnDestroy(): void {
    if (this.typingInterval) {
      clearInterval(this.typingInterval);
    }
  }
}