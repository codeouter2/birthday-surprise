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
}