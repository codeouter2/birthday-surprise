import { Component, EventEmitter, inject, Input, OnDestroy, Output, SecurityContext } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';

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
  formattedLetter: string | null = null;

  private readonly document = inject(DOCUMENT);
  private readonly sanitizer = inject(DomSanitizer);
  private fullText = '';
  private typingInterval?: ReturnType<typeof setInterval>;
  private envelopeTimeout?: ReturnType<typeof setTimeout>;

  openEnvelope(): void {
    if (this.isEnvelopeOpened) return;
    this.isEnvelopeOpened = true;
    this.envelopeTimeout = setTimeout(() => {
      this.showFullPaper = true;
      this.startTypewriter();
    }, 900);
  }

  private startTypewriter(): void {
    const content: string = this.config?.letterContent || '';
    this.formattedLetter = /<\/?[a-z][\w-]*(?=[\s/>])[^>]*>/i.test(content)
      ? this.sanitizer.sanitize(SecurityContext.HTML, content) ?? ''
      : null;
    this.fullText = content;
    if (this.formattedLetter !== null) {
      const scratch = this.document.createElement('template');
      scratch.innerHTML = this.formattedLetter
        .replace(/[\t\r\n ]+/g, ' ')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|li|blockquote|h[1-6])>/gi, '</$1>\n');
      this.fullText = (scratch.content.textContent ?? '')
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean)
        .join('\n');
    }
    const characters = Array.from(this.fullText);
    const speed = Math.max(10, Number(this.config?.typingSpeedMs) || 35);
    let idx = 0;
    this.typedText = '';
    this.isTyping = characters.length > 0;
    if (!this.isTyping) return;

    this.typingInterval = setInterval(() => {
      this.typedText += characters[idx++];
      if (idx === characters.length) this.showFullLetter();
    }, speed);
  }

  showFullLetter(): void {
    if (this.typingInterval) {
      clearInterval(this.typingInterval);
      this.typingInterval = undefined;
    }
    this.typedText = this.fullText;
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
