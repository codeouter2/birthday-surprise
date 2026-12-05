import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step2-greeting',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step2-greeting.component.html',
  styleUrls: ['./step2-greeting.component.css']
})
export class Step2GreetingComponent {
  @Input() config: any;
  @Output() accepted = new EventEmitter<void>();

  moveNoBtn(event: Event): void {
    const btn = event.target as HTMLElement;
    const maxOffset = window.innerWidth < 600 ? 65 : 110;
    const x = Math.floor(Math.random() * maxOffset * 2) - maxOffset;
    const y = Math.floor(Math.random() * maxOffset * 1.5) - maxOffset * 0.75;
    btn.style.transform = `translate(${x}px, ${y}px)`;
  }
}