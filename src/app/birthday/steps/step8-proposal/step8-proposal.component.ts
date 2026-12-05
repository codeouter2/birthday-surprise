import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step8-proposal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step8-proposal.component.html',
  styleUrls: ['./step8-proposal.component.css']
})
export class Step8ProposalComponent {
  @Input() config: any;
  @Output() celebrate = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();

  proposalStep = 1;
  hasAccepted = false;

  openGift(): void {
    this.proposalStep = 2;
    this.celebrate.emit();
  }

  kneel(): void {
    this.proposalStep = 3;
  }

  accept(): void {
    this.hasAccepted = true;
    this.celebrate.emit();
  }
}