import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  QueryList,
  ViewChildren
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type UnlockMode = 'pin' | 'passcode';

@Component({
  selector: 'app-step1-passcode',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './step1-passcode.component.html',
  styleUrl: './step1-passcode.component.css'
})
export class Step1PasscodeComponent implements OnInit, AfterViewInit {
  @Input() config: any;
  @Input() recipientName = '';
  @Output() unlocked = new EventEmitter<void>();

  @ViewChildren('pinInput') pinInputs!: QueryList<ElementRef<HTMLInputElement>>;

  mode: UnlockMode = 'pin';
  pinDigits: string[] = [];
  passcodeInput = '';
  errorMessage = false;

  // Palace door intro
  doorOpening = false;
  doorGone = false;
  doorEntered = false;

  openDoor(): void {
    if (this.doorOpening) return;
    this.doorOpening = true;
    setTimeout(() => (this.doorGone = true), 3000);
    setTimeout(() => {
      this.doorEntered = true;
      if (this.mode === 'pin') setTimeout(() => this.focusBox(0), 500);
    }, 5800);
  }

  ngOnInit(): void {
    const pinLength = String(this.config?.correctPin ?? this.config?.birthdayPin ?? '').length || 6;
    this.pinDigits = new Array(pinLength).fill('');

    this.mode = this.config?.defaultMode === 'passcode' ? 'passcode' : 'pin';
    this.syncModeWithConfig();
  }

  ngAfterViewInit(): void {
    if (this.mode === 'pin' && this.doorEntered) {
      setTimeout(() => this.focusBox(0), 120);
    }
  }

  trackByIndex(index: number): number {
    return index;
  }

  private syncModeWithConfig(): void {
    if (this.mode === 'pin' && this.config?.pinEnabled === false && this.config?.passcodeEnabled !== false) {
      this.mode = 'passcode';
    } else if (
      this.mode === 'passcode' &&
      this.config?.passcodeEnabled === false &&
      this.config?.pinEnabled !== false
    ) {
      this.mode = 'pin';
    }
  }

  switchMode(nextMode: UnlockMode): void {
    this.mode = nextMode;
    this.errorMessage = false;
    if (nextMode === 'pin') {
      setTimeout(() => this.focusBox(0), 80);
    }
  }

  private focusBox(index: number): void {
    const list = this.pinInputs?.toArray();
    if (list && list[index]?.nativeElement) {
      list[index].nativeElement.focus();
      list[index].nativeElement.select();
    }
  }

  onPinInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const cleaned = input.value.replace(/\D/g, '').slice(-1);

    this.pinDigits[index] = cleaned;
    input.value = cleaned;
    this.errorMessage = false;

    if (cleaned && index < this.pinDigits.length - 1) {
      this.focusBox(index + 1);
    }

    if (this.pinDigits.every(d => d !== '')) {
      this.verify();
    }
  }

  onPinKeyDown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace') {
      if (!this.pinDigits[index] && index > 0) {
        this.pinDigits[index - 1] = '';
        this.focusBox(index - 1);
      } else {
        this.pinDigits[index] = '';
      }
      this.errorMessage = false;
    } else if (event.key === 'ArrowLeft' && index > 0) {
      this.focusBox(index - 1);
    } else if (event.key === 'ArrowRight' && index < this.pinDigits.length - 1) {
      this.focusBox(index + 1);
    } else if (event.key === 'Enter') {
      this.verify();
    }
  }

  onPinPaste(event: ClipboardEvent): void {
    const pasted = event.clipboardData?.getData('text')?.replace(/\D/g, '') || '';
    if (!pasted) return;

    event.preventDefault();
    const len = this.pinDigits.length;
    const chars = pasted.slice(0, len).split('');
    this.pinDigits = new Array(len).fill('');
    chars.forEach((ch, idx) => {
      this.pinDigits[idx] = ch;
    });
    this.errorMessage = false;

    const nextFocus = Math.min(chars.length, len - 1);
    setTimeout(() => this.focusBox(nextFocus), 20);

    if (chars.length === len) {
      setTimeout(() => this.verify(), 80);
    }
  }

  clearPin(): void {
    this.pinDigits = new Array(this.pinDigits.length).fill('');
    this.errorMessage = false;
    this.focusBox(0);
  }

  verify(): void {
    const expectedPin = String(this.config?.correctPin ?? this.config?.birthdayPin ?? '').trim();
    const expectedPasscode = String(this.config?.correctPasscode ?? '').trim();

    if (this.mode === 'pin') {
      const enteredPin = this.pinDigits.join('').trim();
      if (expectedPin && enteredPin === expectedPin) {
        this.errorMessage = false;
        this.unlocked.emit();
      } else {
        this.errorMessage = true;
      }
      return;
    }

    const enteredPasscode = this.passcodeInput.trim();
    if (
      (expectedPasscode && enteredPasscode.toLowerCase() === expectedPasscode.toLowerCase()) ||
      (this.config?.pinEnabled !== false && expectedPin && enteredPasscode === expectedPin)
    ) {
      this.errorMessage = false;
      this.unlocked.emit();
    } else {
      this.errorMessage = true;
    }
  }
}