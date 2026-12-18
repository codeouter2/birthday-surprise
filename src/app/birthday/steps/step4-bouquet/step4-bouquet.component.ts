import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step4-bouquet',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step4-bouquet.component.html',
  styleUrl: './step4-bouquet.component.css'
})
export class Step4BouquetComponent {
  @Input() config: any;
  @Output() confetti = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();

  stage: 'closed' | 'opening' | 'bouquet' | 'message' = 'closed';

  openGift(): void {
    if (this.stage === 'closed') this.stage = 'opening';
  }

  revealBouquet(): void {
    if (this.stage !== 'opening') return;
    this.stage = 'bouquet';
    this.confetti.emit();
  }

  showMessage(): void {
    this.stage = 'message';
    this.confetti.emit();
  }
}