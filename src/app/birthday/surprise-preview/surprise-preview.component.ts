import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import {
  Step1Payload,
  SurpriseProject,
  SurpriseRtdbService
} from '../services/birthday-project.service';
import { Step1PasscodeComponent } from '../steps/step1-passcode/step1-passcode.component';

@Component({
  selector: 'app-surprise-preview',
  standalone: true,
  imports: [CommonModule, RouterModule, Step1PasscodeComponent],
  template: `
    <div class="preview-shell" *ngIf="!loading && project; else loadingTpl">
     <div class="preview-toolbar">
        <a [routerLink]="['/forms', project.uniqueId]" class="back-link">
          ← Back to Step 1 Form ({{ project.uniqueId }})
        </a>
        <span class="recipient-tag">
          {{ project.name }} • Turning {{ project.age }}
        </span>
      </div>

      <app-step1-passcode
        *ngIf="!isUnlocked && step1Data?.enabled !== false"
        [config]="step1Data"
        [recipientName]="project.name"
        (unlocked)="onStep1Unlocked()">
      </app-step1-passcode>

      <div class="unlocked-state" *ngIf="isUnlocked || step1Data?.enabled === false">
        <div class="unlocked-card">
          <h2>🎉 Vault Unlocked for {{ project.name }}!</h2>
          <p>Step 1 completed successfully. Future steps will continue right here.</p>
          <button type="button" class="replay-btn" (click)="isUnlocked = false">
            ↺ Lock & Preview Step 1 Again
          </button>
        </div>
      </div>
    </div>

    <ng-template #loadingTpl>
      <div class="loading-box">Loading surprise preview...</div>
    </ng-template>
  `,
  styles: [`
    .preview-shell {
      min-height: 100vh;
      background: radial-gradient(circle at 20% 20%, #ffe6ef 0%, #fbe4eb 55%, #f7d6e3 100%);
    }
    .preview-toolbar {
      position: sticky;
      top: 0;
      z-index: 30;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 10px 16px;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid #ffc2d4;
    }
    .back-link {
      text-decoration: none;
      color: #b5174c;
      font-weight: 600;
      font-size: 0.84rem;
    }
    .recipient-tag {
      font-size: 0.82rem;
      font-weight: 600;
      color: #7a2236;
    }
    .unlocked-state {
      min-height: calc(100vh - 52px);
      display: grid;
      place-items: center;
      padding: 24px;
    }
    .unlocked-card {
      max-width: 460px;
      background: #fff;
      border: 2px solid #ffc2d4;
      border-radius: 24px;
      padding: 28px 24px;
      text-align: center;
      box-shadow: 0 18px 40px rgba(255, 0, 85, 0.14);
    }
    .unlocked-card h2 {
      font-family: 'Caveat', cursive;
      font-size: 2.4rem;
      color: #7a2236;
      margin: 0 0 8px;
    }
    .unlocked-card p {
      color: #8c3b52;
      font-size: 0.92rem;
      margin: 0 0 18px;
    }
    .replay-btn {
      border: none;
      border-radius: 18px;
      padding: 11px 20px;
      font-size: 0.9rem;
      font-weight: 600;
      color: #fff;
      background: linear-gradient(135deg, #ff1e68 0%, #e6004c 100%);
      cursor: pointer;
    }
    .loading-box {
      min-height: 100vh;
      display: grid;
      place-items: center;
      color: #7a2236;
      font-weight: 600;
    }
  `]
})
export class SurprisePreviewComponent implements OnInit {
  project: SurpriseProject | null = null;
  loading = true;
  isUnlocked = false;

  constructor(
    private route: ActivatedRoute,
    private projectService: SurpriseRtdbService
  ) {}

  async ngOnInit(): Promise<void> {
    this.route.paramMap.subscribe(async (params) => {
      this.loading = true;
      this.isUnlocked = false;
      const uniqueId = params.get('uniqueId') || 'default_surprise';
      this.project = await this.projectService.getProject(uniqueId);
      this.loading = false;
    });
  }

  get step1Data(): Partial<Step1Payload> | undefined {
    return this.project?.steps?.['step1'] as Partial<Step1Payload> | undefined;
  }

  onStep1Unlocked(): void {
    this.isUnlocked = true;
  }
}