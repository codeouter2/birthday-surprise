import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

const GRID_SIZE = 3;
const PIECE_COUNT = GRID_SIZE * GRID_SIZE;

@Component({
  selector: 'app-step12-puzzle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step12-puzzle.component.html',
  styleUrl: './step12-puzzle.component.css'
})
export class Step12PuzzleComponent implements OnChanges {
  @Input() config: any;
  @Output() celebrate = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();

  readonly slots = Array.from({ length: PIECE_COUNT }, (_, index) => index);
  pieces: number[] = [];
  placed: boolean[] = Array(PIECE_COUNT).fill(false);
  selectedPiece: number | null = null;
  draggingPiece: number | null = null;
  photoRatio = 1;
  imageReady = false;
  imageFailed = false;
  completed = false;
  feedback = '';

  dragX = 0;
  dragY = 0;
  dragWidth = 0;
  dragHeight = 0;

  private activePointer: number | null = null;
  private pointerPiece: number | null = null;
  private pointerStartX = 0;
  private pointerStartY = 0;

  get imageUrl(): string {
    return typeof this.config?.imageUrl === 'string' ? this.config.imageUrl.trim() : '';
  }

  get pictureBackground(): string {
    return 'url("' + this.imageUrl.replace(/"/g, '%22') + '")';
  }

  get placedCount(): number { return this.placed.filter(Boolean).length; }

  ngOnChanges(changes: SimpleChanges): void {
    const change = changes['config'];
    if (!change || (!change.firstChange && change.previousValue?.imageUrl === change.currentValue?.imageUrl)) return;
    this.imageReady = false;
    this.imageFailed = false;
    this.photoRatio = 1;
    this.resetPuzzle();
  }

  onPhotoLoaded(event: Event): void {
    const photo = event.target as HTMLImageElement;
    if (!photo.naturalWidth || !photo.naturalHeight) return;
    this.photoRatio = photo.naturalWidth / photo.naturalHeight;
    this.imageReady = true;
  }

  onPhotoError(): void {
    this.imageFailed = true;
    this.imageReady = false;
  }

  piecePosition(index: number): string {
    const step = 100 / (GRID_SIZE - 1);
    return (index % GRID_SIZE) * step + '% ' + Math.floor(index / GRID_SIZE) * step + '%';
  }

  selectPiece(index: number): void {
    if (!this.imageReady || this.completed || this.placed[index]) return;
    this.selectedPiece = index;
    this.feedback = 'Choose its matching space.';
  }

  selectSlot(index: number): void {
    if (this.selectedPiece === null || this.completed || this.placed[index]) return;
    if (this.selectedPiece !== index) {
      this.feedback = 'Not quite. Try another space!';
      return;
    }
    this.placed[index] = true;
    this.selectedPiece = null;
    this.feedback = 'Perfect fit!';
    if (this.placedCount === PIECE_COUNT) {
      this.completed = true;
      this.feedback = '';
      this.celebrate.emit();
    }
  }

  startDrag(index: number, event: PointerEvent): void {
    if (!this.imageReady || this.completed || this.placed[index] || this.activePointer !== null) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    const piece = event.currentTarget as HTMLButtonElement;
    this.selectPiece(index);
    this.activePointer = event.pointerId;
    this.pointerPiece = index;
    this.pointerStartX = event.clientX;
    this.pointerStartY = event.clientY;
    this.dragX = event.clientX;
    this.dragY = event.clientY;
    this.dragWidth = piece.offsetWidth;
    this.dragHeight = piece.offsetHeight;
    piece.setPointerCapture(event.pointerId);
  }

  moveDrag(event: PointerEvent): void {
    if (event.pointerId !== this.activePointer || this.pointerPiece === null) return;
    if (Math.hypot(event.clientX - this.pointerStartX, event.clientY - this.pointerStartY) > 6) {
      this.draggingPiece = this.pointerPiece;
    }
    if (this.draggingPiece !== null) {
      event.preventDefault();
      this.dragX = event.clientX;
      this.dragY = event.clientY;
    }
  }

  finishDrag(event: PointerEvent): void {
    if (event.pointerId !== this.activePointer) return;

    if (this.draggingPiece !== null) {
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-puzzle-slot]');
      if (target) {
        const slot = Number(target.getAttribute('data-puzzle-slot'));
        if (Number.isInteger(slot) && slot >= 0 && slot < PIECE_COUNT) this.selectSlot(slot);
      }
    }

    this.cancelDrag(event);
  }

  cancelDrag(event: PointerEvent): void {
    if (event.pointerId !== this.activePointer) return;
    this.activePointer = null;
    this.pointerPiece = null;
    this.draggingPiece = null;
    const piece = event.currentTarget as HTMLButtonElement;
    if (piece.hasPointerCapture(event.pointerId)) piece.releasePointerCapture(event.pointerId);
  }

  resetPuzzle(): void {
    this.placed = Array(PIECE_COUNT).fill(false);
    this.selectedPiece = null;
    this.draggingPiece = null;
    this.activePointer = null;
    this.pointerPiece = null;
    this.completed = false;
    this.feedback = '';
    this.pieces = [...this.slots];
    for (let index = this.pieces.length - 1; index > 0; index--) {
      const random = Math.floor(Math.random() * (index + 1));
      [this.pieces[index], this.pieces[random]] = [this.pieces[random], this.pieces[index]];
    }
    if (this.pieces.every((piece, index) => piece === index)) {
      this.pieces.push(this.pieces.shift()!);
    }
  }
}