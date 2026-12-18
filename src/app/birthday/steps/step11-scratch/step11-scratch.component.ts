import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

const REVEAL_THRESHOLD = 62;

@Component({
  selector: 'app-step11-scratch',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step11-scratch.component.html',
  styleUrl: './step11-scratch.component.css'
})
export class Step11ScratchComponent implements OnChanges {
  @Input() config: any;
  @Input() hasNextStep = false;
  @Output() celebrate = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();

  scratchProgress = 0;
  revealed = false;
  imageReady = false;
  imageFailed = false;

  private canvas?: HTMLCanvasElement;
  private context: CanvasRenderingContext2D | null = null;
  private activePointer: number | null = null;
  private lastPoint: { x: number; y: number } | null = null;
  private lastProgressCheck = 0;

  @ViewChild('scratchCanvas') set scratchCanvas(ref: ElementRef<HTMLCanvasElement> | undefined) {
    this.canvas = ref?.nativeElement;
    this.context = this.canvas?.getContext('2d', { willReadFrequently: true }) ?? null;
    this.drawCover();
  }

  get nextButtonText(): string {
    const label = this.config?.nextButtonText;
    return this.hasNextStep && (!label || label === 'Finish Surprise') ? 'Continue to your picture puzzle' : label || 'Finish Surprise';
  }

  get imageUrl(): string {
    return typeof this.config?.imageUrl === 'string' ? this.config.imageUrl.trim() : '';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['config']) return;
    this.scratchProgress = 0;
    this.revealed = false;
    this.imageReady = false;
    this.imageFailed = false;
    this.activePointer = null;
    this.lastPoint = null;
    this.lastProgressCheck = 0;
    this.drawCover();
  }

  startScratch(event: PointerEvent): void {
    if (!this.canvas || !this.context || !this.imageReady || this.revealed || this.activePointer !== null) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    this.activePointer = event.pointerId;
    this.canvas.setPointerCapture(event.pointerId);
    const point = this.canvasPoint(event);
    this.lastPoint = point;
    this.context.globalCompositeOperation = 'destination-out';
    this.context.beginPath();
    this.context.arc(point.x, point.y, 48, 0, Math.PI * 2);
    this.context.fill();
    this.updateProgress();
  }

  moveScratch(event: PointerEvent): void {
    if (event.pointerId !== this.activePointer || !this.context || !this.lastPoint || this.revealed) return;
    event.preventDefault();
    const point = this.canvasPoint(event);
    this.context.globalCompositeOperation = 'destination-out';
    this.context.lineWidth = 96;
    this.context.lineCap = 'round';
    this.context.lineJoin = 'round';
    this.context.beginPath();
    this.context.moveTo(this.lastPoint.x, this.lastPoint.y);
    this.context.lineTo(point.x, point.y);
    this.context.stroke();
    this.lastPoint = point;
    this.updateProgress();
  }

  finishScratch(event: PointerEvent): void {
    if (event.pointerId !== this.activePointer) return;
    this.activePointer = null;
    this.lastPoint = null;
    if (this.canvas?.hasPointerCapture(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
    this.updateProgress(true);
  }

  revealPhoto(): void {
    if (!this.imageReady || this.revealed) return;
    this.revealed = true;
    this.scratchProgress = 100;
    this.celebrate.emit();
  }

  onImageError(): void {
    this.imageFailed = true;
    this.imageReady = false;
  }

  private canvasPoint(event: PointerEvent): { x: number; y: number } {
    const canvas = this.canvas!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height
    };
  }

  private drawCover(): void {
    if (!this.canvas || !this.context) return;
    const { width, height } = this.canvas;
    const ctx = this.context;
    ctx.globalCompositeOperation = 'source-over';
    const foil = ctx.createLinearGradient(0, 0, width, height);
    foil.addColorStop(0, '#b98450');
    foil.addColorStop(.19, '#ffedbb');
    foil.addColorStop(.45, '#d5a673');
    foil.addColorStop(.67, '#fff0c9');
    foil.addColorStop(1, '#b98152');
    ctx.fillStyle = foil;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#fff6d9';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, width - 40, height - 40);
    ctx.strokeStyle = '#946537';
    ctx.lineWidth = 1;
    ctx.strokeRect(29, 29, width - 58, height - 58);

    ctx.fillStyle = '#fff7dd';
    ctx.globalAlpha = .38;
    for (let y = 58; y < height - 35; y += 48) {
      for (let x = 56; x < width - 35; x += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#885536';
    ctx.textAlign = 'center';
    ctx.font = '700 90px Georgia, serif';
    ctx.fillText('♥', width / 2, height / 2 - 46);
    ctx.font = '700 42px Georgia, serif';
    ctx.fillText('Scratch here', width / 2, height / 2 + 35);
    ctx.font = '500 24px Poppins, Arial, sans-serif';
    ctx.fillText('A memory is waiting for you', width / 2, height / 2 + 85);
  }

  private updateProgress(force = false): void {
    if (!this.canvas || !this.context || this.revealed) return;
    const now = performance.now();
    if (!force && now - this.lastProgressCheck < 100) return;
    this.lastProgressCheck = now;
    const { width, height } = this.canvas;
    const pixels = this.context.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let samples = 0;
    for (let y = 4; y < height; y += 8) {
      for (let x = 4; x < width; x += 8) {
        samples++;
        if (pixels[(y * width + x) * 4 + 3] < 64) cleared++;
      }
    }
    this.scratchProgress = Math.round(cleared / samples * 100);
    if (this.scratchProgress >= REVEAL_THRESHOLD) this.revealPhoto();
  }
}