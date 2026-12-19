import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  STEP_REGISTRY,
  StepDefinition,
  SurpriseProject,
  StepAddOnGroup,
  SurpriseRtdbService
} from '../../services/birthday-project.service';
import { FormsAccessService } from '../forms.guard';
import { HeartQrShareComponent } from '../../components/heart-qr-share/heart-qr-share.component';
import {
  SUPABASE_ALLOWED_FILE_TYPES,
  SUPABASE_MAX_FILE_BYTES,
  SUPABASE_STORAGE_BUCKET,
  SUPABASE_URL,
  supabase
} from '../../core/supabase.client';

const STEP2_FIELDS: Record<string, { label: string; placeholder?: string }> = {
  badgeText: { label: 'Greeting badge text', placeholder: '🎉 SPECIAL BIRTHDAY EDITION 🎉' },
  greetingText: { label: 'Greeting headline', placeholder: 'e.g. Happy Birthday' },
  displayFirstName: { label: 'First name line', placeholder: 'Name shown on the greeting' },
  displaySecondLine: { label: 'Second name line', placeholder: 'Optional second line' },
  questionText: { label: 'Greeting message', placeholder: 'Write a warm birthday message' },
  yesButtonText: { label: 'Continue button', placeholder: 'Text for the continue button' },
  noButtonText: { label: 'Alternative button', placeholder: 'Text for the other button' }
};

const STEP3_FIELDS: Record<string, { label: string; placeholder?: string }> = {
  title: { label: 'Balloons heading', placeholder: 'e.g. Pop the Birthday Balloons!' },
  subtitle: { label: 'Instructions', placeholder: 'Tell them how to play' },
  nextButtonText: { label: 'Continue button', placeholder: 'Text shown after every balloon pops' },
  balloons: { label: 'Birthday balloons' },
  background: { label: 'Sky colors' }
};

const STEP7_FIELDS: Record<string, { label: string; placeholder?: string }> = {
  envelopePrompt: { label: 'Envelope message', placeholder: 'Invite them to open the letter' },
  letterContent: { label: 'Love letter (HTML)', placeholder: 'Write your letter. Example: <p>I love <strong>you</strong>!</p>' },
  typingSpeedMs: { label: 'Typing speed (milliseconds)', placeholder: '35' },
  nextButtonText: { label: 'Continue button', placeholder: 'Text shown after the letter' }
};

const STEP8_FIELDS: Record<string, { label: string; placeholder?: string }> = {
  heading: { label: 'Proposal heading', placeholder: 'A Question From My Heart' },
  boyName: { label: 'Boy name', placeholder: 'Name shown above the boy' },
  girlName: { label: 'Girl name', placeholder: 'Name shown above the girl' },
  voiceNoteUrl: { label: 'Personal voice note (optional)' },
  tapPrompt: { label: 'Gift prompt', placeholder: 'Invite them to open the gift' },
  tapHint: { label: 'Gift button hint', placeholder: 'e.g. Tap to open' },
  listenButtonText: { label: 'Audio button text', placeholder: 'Text for the listen button' },
  walkingQuote: { label: 'Walking scene quote', placeholder: 'Write a short romantic quote' },
  proposalTitle: { label: 'Proposal title', placeholder: 'Will you be mine forever?' },
  acceptedTitle: { label: 'Accepted title', placeholder: 'A joyful message after yes' },
  acceptButtonText: { label: 'Accept button', placeholder: 'e.g. Yes, always!' },
  nextButtonText: { label: 'Continue button', placeholder: 'Text for the next surprise' },
  proposalBodyHtml: { label: 'Proposal message', placeholder: 'Write your proposal message' },
  acceptedSubtext: { label: 'Accepted message', placeholder: 'Add a little message for the moment' },
  sceneVibe: { label: 'Scene colors and effects' }
};

const STEP9_FIELDS: Record<string, { label: string; placeholder?: string }> = {
  badgeText: { label: 'Badge text', placeholder: 'Short label above the coupons' },
  nextButtonText: { label: 'Continue button', placeholder: 'Text for the next surprise' },
  title: { label: 'Coupon page title', placeholder: 'Name your coupon collection' },
  subtitle: { label: 'Instructions', placeholder: 'Tell them how to use the coupons' },
  coupons: { label: 'Love coupons' }
};

const STEP10_FIELDS: Record<string, { label: string; placeholder?: string }> = {
  senderName: { label: 'From whom', placeholder: 'e.g. Ajay' },
  backgroundImageUrl: { label: 'Gallery background photo (optional)' },
  memoriesTitle: { label: 'Memories title', placeholder: 'e.g. Nagpur ✈️ Mumbai Memories' },
  badgeText: { label: 'Gallery badge', placeholder: 'Short label above the gallery' },
  galleryButtonText: { label: 'Open gallery button', placeholder: 'Text for opening the gallery' },
  closeGalleryButtonText: { label: 'Close gallery button', placeholder: 'Text for closing the gallery' },
  signaturePrefix: { label: 'Signature prefix', placeholder: 'e.g. Forever yours,' },
  heading: { label: 'Gallery heading', placeholder: 'Write a heading for the final surprise' },
  letterBody: { label: 'Closing message', placeholder: 'Write a personal note before the gallery' },
  ctaSubtitle: { label: 'Gallery introduction', placeholder: 'Invite them to explore the photos' },
  signoffText: { label: 'Sign-off message', placeholder: 'Add a closing line' },
  galleryPhotos: { label: 'Gallery photos' },
  gallerySongUrl: { label: 'Gallery music' }
};

const STEP11_FIELDS: Record<string, { label: string; placeholder?: string }> = {
  title: { label: 'Scratch picture heading', placeholder: 'One Last Surprise' },
  subtitle: { label: 'Scratch instructions', placeholder: 'Scratch the golden surface' },
  imageUrl: { label: 'Secret picture' },
  revealMessage: { label: 'Message after reveal', placeholder: 'A personal message for your picture' },
  nextButtonText: { label: 'Finish button', placeholder: 'Finish Surprise' }
};
const STEP12_FIELDS: Record<string, { label: string; placeholder?: string }> = {
  title: { label: 'Picture puzzle heading', placeholder: 'Put Our Memory Together' },
  subtitle: { label: 'Puzzle instructions', placeholder: 'Drag pieces to their matching spaces' },
  imageUrl: { label: 'Puzzle picture' },
  completionMessage: { label: 'Message after completion', placeholder: 'A special message for the finished picture' },
  nextButtonText: { label: 'Finish button', placeholder: 'Finish Surprise' }
};
const STEP1_FIELDS: Record<string, { label: string; placeholder?: string }> = {
  backgroundMusicUrl: { label: 'Background music' },
  title: { label: 'Vault title', placeholder: 'Enter a title for the vault' },
  subtitle: { label: 'Subtitle', placeholder: 'Tell the recipient how to unlock the vault' },
  buttonText: { label: 'Unlock button text', placeholder: 'e.g. Unlock my surprise' },
  defaultMode: { label: 'Opening tab', placeholder: 'Enter pin or passcode' },
  pinEnabled: { label: 'Enable birthday PIN' },
  correctPin: { label: 'Birthday PIN', placeholder: 'Enter a six-digit PIN' },
  pinTabLabel: { label: 'PIN tab label', placeholder: 'e.g. Birthday PIN' },
  pinHint: { label: 'PIN hint', placeholder: 'e.g. Use your birthday in DDMMYY format' },
  pinErrorMessage: { label: 'Wrong PIN message', placeholder: 'Enter the message shown for an incorrect PIN' },
  passcodeEnabled: { label: 'Enable secret code' },
  correctPasscode: { label: 'Secret code', placeholder: 'Enter the word or phrase that opens the vault' },
  secretCodeTabLabel: { label: 'Secret code tab label', placeholder: 'e.g. Secret code' },
  placeholder: { label: 'Recipientâ€™s secret code placeholder', placeholder: 'e.g. Enter your secret code' },
  errorMessage: { label: 'Wrong secret code message', placeholder: 'Enter the message shown for an incorrect secret code' }
};

const FIELD_LABELS: Record<string, string> = {
  heading: 'Heading', title: 'Title', subtitle: 'Subtitle', message: 'Message', description: 'Description',
  buttonText: 'Button text', nextButtonText: 'Continue button', badgeText: 'Badge text', toastText: 'Confirmation message',
  displayFirstName: 'First name', displaySecondLine: 'Second line', greetingText: 'Greeting',
  imageUrl: 'Image URL', videoUrl: 'Video URL', songUrl: 'Song URL', backgroundColor: 'Background color',
  primaryColor: 'Primary color', accentColor: 'Accent color', enabled: 'Enabled'
};

@Component({
  selector: 'app-forms-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HeartQrShareComponent],
  template: `
    <div class="workspace">
      <div class="party-backdrop" aria-hidden="true">
        <span class="spark spark-a">✦</span><span class="spark spark-b">✧</span><span class="spark spark-c">✦</span>
        <span class="spark spark-d">◆</span><span class="spark spark-e">✧</span><span class="spark spark-f">◆</span>
        <i class="side-balloon balloon-a"></i><i class="side-balloon balloon-b"></i><i class="side-balloon balloon-c"></i>
      </div>
      <div class="form-alert" *ngIf="formAlertMessage" [class.alert-error]="formAlertIsError"
        [class.alert-success]="!formAlertIsError" [attr.role]="formAlertIsError ? 'alert' : 'status'" aria-live="polite">
        <span class="form-alert-icon" aria-hidden="true">{{ formAlertIsError ? '!' : '✓' }}</span>
        <p>{{ formAlertMessage }}</p>
        <button type="button" (click)="dismissFormAlert()" aria-label="Dismiss message">×</button>
      </div>
      <header class="top-bar">
        <div>
          <span class="badge">ID: {{ uniqueId }}</span>
          <span class="meta locked-recipient" *ngIf="project" title="Recipient name">
            For <strong>{{ project.name }}</strong><span class="recipient-locked-badge"><i class="fa-solid fa-lock" aria-hidden="true"></i> Name locked</span>
            <button type="button" class="name-request-button" *ngIf="!project.recipientNameRequest" (click)="openNameRequest()">Request name change</button>
            <span class="recipient-locked-badge" *ngIf="project.recipientNameRequest as request">{{ request.status === 'pending' ? 'Pending approval: ' + request.requestedName : 'Name change used' }}</span>
          </span>
        </div>
        <a [routerLink]="['/launch', uniqueId]" class="launch-link">
          Final Surprise Launch
        </a>
      </header>

      <dialog #nameRequestDialog class="name-request-dialog" aria-labelledby="name-request-title"
        (cancel)="nameRequestSaving && $event.preventDefault()" (click)="closeNameRequestOnBackdrop($event)">
        <form class="name-request-panel" (ngSubmit)="submitRecipientNameRequest()">
          <button type="button" class="name-request-close" aria-label="Close" [disabled]="nameRequestSaving" (click)="closeNameRequest()">×</button>
          <div class="name-request-icon" aria-hidden="true"><i class="fa-solid fa-pen-to-square"></i></div>
          <h2 id="name-request-title">A little name correction</h2>
          <p class="name-request-current">Currently for <strong>{{ project?.name }}</strong></p>
          <label for="requested-recipient">New recipient name</label>
          <input id="requested-recipient" name="requestedRecipient" [(ngModel)]="requestedRecipientName" placeholder="Enter the corrected name" autocomplete="off" required />
          <div class="name-request-info"><i class="fa-solid fa-circle-info" aria-hidden="true"></i><span>You have one name change request. Your new name will appear after admin approval.</span></div>
          <p class="name-request-error" *ngIf="nameRequestError" role="alert">{{ nameRequestError }}</p>
          <button type="submit" class="name-request-submit" [disabled]="nameRequestSaving || !requestedRecipientName.trim()">{{ nameRequestSaving ? 'Submitting...' : 'Send request' }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
          <button type="button" class="name-request-cancel" [disabled]="nameRequestSaving" (click)="closeNameRequest()">Cancel</button>
        </form>
      </dialog>

      <!-- < (step 1) (step 2) (step 3) ... > -->
      <div class="carousel-bar">
        <button type="button" class="nav-arrow" (click)="scrollSteps(-220)" aria-label="Previous steps">
          &lt;
        </button>

        <div class="steps-track" #stepsTrack>
          <div class="step-item" *ngFor="let step of steps; let i = index" [class.not-selected]="!isSelected(step.id)">
            <button type="button" class="step-chip" [class.active]="isSelected(step.id) && activeIndex === i"
              [disabled]="updatingSteps || (!isSelected(step.id) && selectedStepIds.length >= stepLimit)" (click)="activateOrAddStep(step, i)">
              <span>{{ step.icon }}</span><span>{{ step.label }}</span><span class="step-state">{{ isSelected(step.id) ? 'Edit' : (stepAddOnRequest?.stepIds?.includes(step.id) ? 'Pending' : '+') }}</span>
            </button>
            <button *ngIf="isSelected(step.id) && step.id !== 'step1'" type="button" class="remove-step" (click)="removeStep(step.id, $event)" [attr.aria-label]="'Remove ' + step.label">×</button>
          </div>
        </div>

        <button type="button" class="nav-arrow" (click)="scrollSteps(220)" aria-label="Next steps">
          &gt;
        </button>
      </div>

      <details class="step-addon-accordion" *ngIf="stepAddOnGroups.length">
        <summary class="step-addon-accordion-summary">
          <span class="addon-accordion-heading"><strong>EXTRA STEPS UNLOCKED</strong><small>View your extra step requests</small></span>
          <span class="addon-accordion-count">{{ stepAddOnGroups.length }} {{ stepAddOnGroups.length === 1 ? 'request' : 'requests' }}</span>
          <i class="fa-solid fa-chevron-down addon-accordion-chevron" aria-hidden="true"></i>
        </summary>
        <div class="step-addon-list">
          <section class="step-addon-pending" *ngFor="let request of stepAddOnGroups" [class.addon-paid]="request.status === 'paid'">
            <div class="pending-addon-icon"><i class="fa-solid" [class.fa-hourglass-half]="request.status === 'pending'" [class.fa-circle-check]="request.status === 'paid'" aria-hidden="true"></i></div>
            <div class="pending-addon-copy">
              <span>{{ request.status === 'paid' ? 'EXTRA STEPS UNLOCKED' : 'EXTRA STEP REQUEST' }}</span>
              <strong>{{ request.stepIds.length }} {{ request.stepIds.length === 1 ? 'step' : 'steps' }} · ₹{{ (request.status === 'paid' ? (request.receivedAmount ?? request.amount) : request.amount) | number:'1.0-2' }}</strong>
              <p>{{ stepAddOnNames(request.stepIds) }}</p>
              <small>{{ request.status === 'paid' ? ((request.receivedAmount ?? request.amount) === 0 ? 'Complimentary access approved. These steps are included in your surprise.' : 'Payment received. These steps are included in your surprise.') : 'Waiting for payment confirmation. These steps unlock once the admin marks payment received.' }}</small>
            </div>
            <button *ngIf="request.status === 'pending'" type="button" class="pending-addon-edit" (click)="openStepAddOnEditor()">Edit request</button>
            <span *ngIf="request.status === 'paid'" class="pending-addon-status">{{ (request.receivedAmount ?? request.amount) === 0 ? 'Free &amp; unlocked' : 'Paid &amp; unlocked' }}</span>
          </section>
        </div>
      </details>
      <div class="step-addon-toolbar" *ngIf="stepLimit < steps.length && selectedStepIds.length >= stepLimit && !stepAddOnRequest">
        <button type="button" class="step-addon-open" (click)="openStepAddOnEditor()">
          <i class="fa-solid fa-plus" aria-hidden="true"></i>
          Request extra steps
        </button>
        <span>Choose extra scenes · ₹50 per step</span>
      </div>
      <section class="step-addon-editor" *ngIf="stepAddOnEditorOpen">
        <div class="step-addon-editor-heading"><span><small>EXTRA SURPRISE STEPS</small><strong>Select the scenes to add</strong></span><button type="button" (click)="stepAddOnEditorOpen = false" aria-label="Close extra step selection">×</button></div>
        <div class="step-addon-options">
          <label *ngFor="let step of steps" [class.unavailable]="isSelected(step.id)" [class.chosen]="addOnStepIds.includes(step.id)">
            <input type="checkbox" [checked]="addOnStepIds.includes(step.id)" [disabled]="isSelected(step.id) || savingAddOn"
              (change)="toggleAddOnStep(step.id, $any($event.target).checked)" />
            <span class="addon-step-icon">{{ step.icon }}</span><span class="addon-step-title"><strong>{{ step.label }}</strong><small>{{ step.title }}</small></span><span class="addon-step-check">✓</span>
          </label>
        </div>
        <div class="step-addon-editor-footer"><span>{{ addOnStepIds.length }} extra {{ addOnStepIds.length === 1 ? 'step' : 'steps' }} · <strong>₹{{ addOnTotal }}</strong></span><div><button type="button" class="addon-cancel" (click)="cancelStepAddOnEdit()">Cancel</button><button type="button" class="addon-submit" [disabled]="savingAddOn" (click)="saveStepAddOnRequest()">{{ savingAddOn ? 'Saving…' : addOnStepIds.length ? (stepAddOnRequest ? 'Update request' : 'Request steps') : 'Remove request' }}</button></div></div>
      </section>

      <div class="grid-layout">
        <!-- ACTIVE STEP FORM -->
        <form class="form-card product-form" [class.passcode-form]="isPasscodeStep" [class.greeting-form]="isGreetingStep" [class.bouquet-form]="isBouquetStep" [class.cake-form]="isCakeStep" [class.moments-form]="isMomentsStep" [class.letter-form]="isLetterStep" [class.proposal-form]="isProposalStep" [class.coupon-form]="isCouponStep" [class.gallery-form]="isGalleryStep" (ngSubmit)="saveCurrentStep()">
          <div class="form-head">
            <h2>{{ currentStep.label }} - {{ currentStep.title }}</h2>
            <button type="button" class="preview-step-btn" (click)="previewCurrentStep()">Preview Step</button>
          </div>

          <section class="step-illustration" [ngClass]="'scene-' + currentStep.id" aria-label="Active surprise scene preview">
            <div class="scene-art" aria-hidden="true"><span class="scene-orbit orbit-left"></span><span class="scene-orbit orbit-right"></span><span class="scene-icon">{{ currentStep.icon }}</span><i class="scene-spark spark-left">✦</i><i class="scene-spark spark-right">✧</i><span class="scene-heart">♡</span></div>
            <div class="scene-copy"><span class="scene-kicker">A PEEK AT THIS MOMENT</span><strong>{{ currentStep.title }}</strong><small>Shape the details and make this scene feel personal.</small></div>
            <span class="scene-number">STEP {{ activeIndex + 1 }}</span>
          </section>

          <div class="field-head availability">
            <label class="toggle-row">
              <input type="checkbox" name="enabled" [(ngModel)]="formState['enabled']" />
              <span>Enable {{ currentStep.label }} in final surprise</span>
            </label>
            <button type="button" class="field-reset"
              [attr.aria-label]="'Restore ' + currentStep.label + ' availability default'" [disabled]="!canResetField('enabled')"
              (click)="resetField('enabled')" title="Restore default"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i></button>
          </div>

          <p class="field-help">
            {{ isPuzzleStep ? 'Upload one photo for the nine-piece picture puzzle and write a completion message.' : isScratchStep ? 'Upload a secret photo and personalize the message revealed after scratching.' : isGalleryStep ? 'Add 3–15 photos and optional music for the final memory gallery.' : (isBalloonsStep ? 'Personalize the balloon messages and colors, then save Step 3.' : (isBouquetStep ? 'Add a bouquet photo and personalize its message.' : (isCakeStep ? 'Personalize the cake celebration and save Step 5.' : (isMomentsStep ? 'Choose up to 15 favorite photos for your memory tree.' : 'Edit the greeting and save your changes.')))) }}
          </p>

          <div class="field" *ngFor="let key of fieldKeys" [class.compact-field]="(isPasscodeStep && isCompactPasscodeField(key)) || (isGreetingStep && isCompactGreetingField(key)) || (isBouquetStep && isCompactBouquetField(key)) || (isCakeStep && isCompactCakeField(key)) || (isMomentsStep && isCompactMomentsField(key)) || (isLetterStep && isCompactLetterField(key)) || (isProposalStep && isCompactProposalField(key)) || (isCouponStep && isCompactCouponField(key)) || (isGalleryStep && isCompactGalleryField(key))">
            <div class="field-head">
              <label [for]="'step-field-' + key">{{ getFieldLabel(key) }}</label>
              <input *ngIf="fieldType(key) === 'boolean'" type="checkbox" [id]="'step-field-' + key"
                [name]="key" [(ngModel)]="formState[key]" />
              <button type="button" class="field-reset"
                [attr.aria-label]="'Restore ' + getFieldLabel(key) + ' default'"
                [disabled]="!canResetField(key)" (click)="resetField(key)" title="Restore default"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i></button>
            </div>
            <select *ngIf="isPasscodeStep && key === 'defaultMode'" [id]="'step-field-' + key"
              [name]="key" [(ngModel)]="formState[key]">
              <option value="pin">Birthday PIN</option>
              <option value="passcode">Secret code</option>
            </select>
            <input *ngIf="fieldType(key) === 'number'" type="number" [id]="'step-field-' + key"
              [name]="key" [(ngModel)]="formState[key]" />
            <input *ngIf="fieldType(key) === 'string' && key !== 'defaultMode' && !isUploadField(key) && !(isLetterStep && key === 'letterContent') && !(isProposalStep && ['walkingQuote', 'proposalBodyHtml', 'acceptedSubtext'].includes(key)) && !(isGalleryStep && ['letterBody', 'ctaSubtitle', 'signoffText'].includes(key))" type="text" [id]="'step-field-' + key"
              [name]="key" [attr.placeholder]="getFieldPlaceholder(key)"
              [(ngModel)]="formState[key]" />
            <textarea *ngIf="isProposalStep && ['walkingQuote', 'proposalBodyHtml', 'acceptedSubtext'].includes(key)" [id]="'step-field-' + key"
              [name]="key" [attr.placeholder]="getFieldPlaceholder(key)" rows="3" [(ngModel)]="formState[key]"></textarea>
            <textarea *ngIf="isLetterStep && key === 'letterContent'" [id]="'step-field-' + key"
              [name]="key" [attr.placeholder]="getFieldPlaceholder(key)" rows="8" [(ngModel)]="formState[key]"></textarea>
            <p *ngIf="isLetterStep && key === 'letterContent'" class="field-help">Plain text works too. Use &lt;p&gt; for paragraphs, &lt;strong&gt; for bold, and &lt;em&gt; for italics.</p>
            <textarea *ngIf="isGalleryStep && ['letterBody', 'ctaSubtitle', 'signoffText'].includes(key)" [id]="'step-field-' + key"
              [name]="key" [attr.placeholder]="getFieldPlaceholder(key)" rows="3" [(ngModel)]="formState[key]"></textarea>
            <div class="bouquet-upload" *ngIf="isUploadField(key)">
              <button type="button" class="bouquet-preview-trigger" *ngIf="isBouquetStep && key === 'imageUrl' && formState[key]"
                (click)="openBouquetPreview()" aria-label="View current bouquet image">
                <i class="fa-solid fa-image" aria-hidden="true"></i>
                <span>View current bouquet image</span>
              </button>
              <img class="media-preview gallery-background-preview" *ngIf="(isScratchStep || isPuzzleStep) && key === 'imageUrl' && formState[key]" [src]="formState[key]" [alt]="isPuzzleStep ? 'Current puzzle picture' : 'Current scratch picture'" />
              <img class="media-preview gallery-background-preview" *ngIf="key === 'backgroundImageUrl' && formState[key]" [src]="formState[key]" alt="Current gallery background photo" />
              <video class="media-preview" *ngIf="key === 'videoUrl' && formState[key]" [src]="formState[key]" controls></video>
              <audio class="media-preview" *ngIf="isAudioUploadField(key) && formState[key]" [src]="formState[key]" controls preload="metadata" (error)="handleMusicPreviewError($event, key)"></audio>
              <label class="upload-button" [for]="'project-media-' + key">
                <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
                {{ mediaUploading ? 'Uploading…' : uploadButtonText(key) }}
              </label>
              <input [id]="'project-media-' + key" class="file-input" type="file" [attr.accept]="uploadAccept(key)"
                [disabled]="mediaUploading || saving" (change)="uploadProjectMedia($event, key)" />
              <p class="upload-hint">{{ uploadHint(key) }}</p>
            </div>
            <div class="balloon-editor-list" *ngIf="isBalloonsStep && key === 'balloons'">
              <div class="balloon-editor-card" *ngFor="let balloon of formState['balloons']; let balloonIndex = index">
                <div class="balloon-editor-heading">
                  <span class="balloon-number">Balloon {{ balloonIndex + 1 }}</span>
                  <button type="button" class="field-reset" [attr.aria-label]="'Restore balloon ' + (balloonIndex + 1) + ' defaults'"
                    [disabled]="!canResetBalloon(balloonIndex)" (click)="resetBalloon(balloonIndex)" title="Restore balloon defaults">
                    <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                  </button>
                </div>
                <label [for]="'balloon-word-' + balloonIndex">Word revealed</label>
                <input type="text" [id]="'balloon-word-' + balloonIndex" [name]="'balloonWord' + balloonIndex"
                  placeholder="e.g. Joyful" [(ngModel)]="balloon.word" />
                <label [for]="'balloon-description-' + balloonIndex">Birthday wish</label>
                <input type="text" [id]="'balloon-description-' + balloonIndex" [name]="'balloonDescription' + balloonIndex"
                  placeholder="Write a short birthday wish" [(ngModel)]="balloon.description" />
                <div class="balloon-color-row">
                  <label [for]="'balloon-color-' + balloonIndex">Balloon</label>
                  <input type="color" [id]="'balloon-color-' + balloonIndex" [name]="'balloonColor' + balloonIndex" [(ngModel)]="balloon.color" />
                  <label [for]="'balloon-knot-' + balloonIndex">Knot</label>
                  <input type="color" [id]="'balloon-knot-' + balloonIndex" [name]="'balloonKnot' + balloonIndex" [(ngModel)]="balloon.knotColor" />
                  <label [for]="'balloon-thread-' + balloonIndex">String</label>
                  <input type="color" [id]="'balloon-thread-' + balloonIndex" [name]="'balloonThread' + balloonIndex" [(ngModel)]="balloon.threadColor" />
                </div>
              </div>
            </div>
            <div class="background-colors" *ngIf="isBalloonsStep && key === 'background'">
              <label *ngFor="let colorName of backgroundColorKeys">
                <span>{{ colorName | titlecase }}</span>
                <input type="color" [name]="'background-' + colorName" [(ngModel)]="formState['background'][colorName + 'Color']" />
              </label>
            </div>
            <div class="moments-manager" *ngIf="(isMomentsStep && key === 'photos') || (isGalleryStep && key === 'galleryPhotos')">
              <div class="moments-manager-actions">
                <button type="button" class="moments-open-button" (click)="openMomentsManager()">
                  <i class="fa-solid fa-images" aria-hidden="true"></i>
                  Manage photos <span>{{ momentPhotos.length }}</span>
                </button>
                <label class="moments-upload-button" [attr.for]="photoUploadInputId" [class.upload-disabled]="momentActionBusy || momentPhotos.length >= 15">
                  <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i> Add photos
                </label>
                <input [id]="photoUploadInputId" class="file-input" type="file" accept="image/png,image/jpeg" multiple
                  [disabled]="momentActionBusy || momentPhotos.length >= 15" (change)="uploadMomentPhotos($event)" />
              </div>
              <p class="upload-hint">{{ isGalleryStep ? 'Upload 3–15 PNG or JPG photos. Up to 50 MB each.' : 'Add up to 15 PNG or JPG photos. Up to 50 MB each.' }}</p>
            </div>
            <div class="object-list-editor" *ngIf="isArrayValue(formState[key]) && !isBalloonsStep && !(isMomentsStep && key === 'photos') && !(isGalleryStep && key === 'galleryPhotos') && objectArray(key).length">
              <div class="object-item-card" *ngFor="let item of objectArray(key); let itemIndex = index">
                <div class="object-item-heading">
                  <span *ngIf="!isCouponStep">{{ itemLabel(key, itemIndex) }}</span>
                  <button *ngIf="isCouponStep" type="button" class="coupon-accordion-toggle"
                    [attr.aria-expanded]="openCouponIndex === itemIndex"
                    (click)="toggleCouponAccordion(itemIndex)">
                    <span class="coupon-accordion-name">{{ item['title'] || ('Coupon ' + (itemIndex + 1)) }}</span>
                    <span class="coupon-accordion-state">{{ openCouponIndex === itemIndex ? 'Hide details' : 'Edit coupon' }}</span>
                    <i class="fa-solid" [class.fa-chevron-down]="openCouponIndex !== itemIndex" [class.fa-chevron-up]="openCouponIndex === itemIndex" aria-hidden="true"></i>
                  </button>
                </div>
                <div class="nested-field" *ngFor="let nestedKey of objectKeys(item)"
                  [hidden]="isCouponStep && openCouponIndex !== itemIndex"
                  [class.coupon-field-icon]="isCouponStep && nestedKey === 'icon'"
                  [class.coupon-field-title]="isCouponStep && nestedKey === 'title'"
                  [class.coupon-field-description]="isCouponStep && nestedKey === 'description'"
                  [class.coupon-field-code]="isCouponStep && nestedKey === 'code'">
                  <div class="field-head">
                    <label [for]="'nested-' + key + '-' + itemIndex + '-' + nestedKey">{{ getFieldLabel(nestedKey) }}</label>
                    <button type="button" class="field-reset"
                      [attr.aria-label]="'Restore ' + getFieldLabel(nestedKey) + ' default'"
                      [disabled]="!canResetNestedField(key, itemIndex, nestedKey)"
                      (click)="resetNestedField(key, itemIndex, nestedKey)" title="Restore default">
                      <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                    </button>
                  </div>
                  <input *ngIf="nestedValueType(item[nestedKey]) === 'string' && !isColorField(nestedKey)" type="text"
                    [id]="'nested-' + key + '-' + itemIndex + '-' + nestedKey"
                    [name]="key + itemIndex + nestedKey"
                    [placeholder]="'Enter ' + getFieldLabel(nestedKey).toLowerCase()"
                    [(ngModel)]="item[nestedKey]" />
                  <input *ngIf="nestedValueType(item[nestedKey]) === 'number'" type="number"
                    [id]="'nested-' + key + '-' + itemIndex + '-' + nestedKey"
                    [name]="key + itemIndex + nestedKey" [(ngModel)]="item[nestedKey]" />
                  <input *ngIf="isColorField(nestedKey)" type="color"
                    [id]="'nested-' + key + '-' + itemIndex + '-' + nestedKey"
                    [name]="key + itemIndex + nestedKey" [(ngModel)]="item[nestedKey]" />
                </div>
              </div>
            </div>
            <div class="object-field-list" *ngIf="fieldType(key) === 'object' && !isArrayValue(formState[key]) && !isBalloonsStep">
              <div class="nested-field" *ngFor="let nestedKey of objectKeys(formState[key])">
                <div class="field-head">
                  <label [for]="'nested-' + key + '-' + nestedKey">{{ getFieldLabel(nestedKey) }}</label>
                  <button type="button" class="field-reset"
                    [attr.aria-label]="'Restore ' + getFieldLabel(nestedKey) + ' default'"
                    [disabled]="!canResetNestedObjectField(key, nestedKey)"
                    (click)="resetNestedObjectField(key, nestedKey)" title="Restore default">
                    <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                  </button>
                </div>
                <input *ngIf="nestedValueType(formState[key][nestedKey]) === 'string' && !isColorField(nestedKey)" type="text"
                  [id]="'nested-' + key + '-' + nestedKey" [name]="key + nestedKey"
                  [placeholder]="'Enter ' + getFieldLabel(nestedKey).toLowerCase()"
                  [(ngModel)]="formState[key][nestedKey]" />
                <input *ngIf="isColorField(nestedKey)" type="color"
                  [id]="'nested-' + key + '-' + nestedKey" [name]="key + nestedKey"
                  [(ngModel)]="formState[key][nestedKey]" />
                <input *ngIf="nestedValueType(formState[key][nestedKey]) === 'boolean'" type="checkbox"
                  [id]="'nested-' + key + '-' + nestedKey" [name]="key + nestedKey" [(ngModel)]="formState[key][nestedKey]" />
              </div>
            </div>
            <div class="string-list-editor" *ngIf="isArrayValue(formState[key]) && !isBalloonsStep && !(isMomentsStep && key === 'photos') && !(isGalleryStep && key === 'galleryPhotos') && !(isCouponStep && key === 'coupons')">
              <input type="text" [id]="'step-field-' + key" [name]="key"
                [placeholder]="'Enter ' + getFieldLabel(key).toLowerCase()"
                [ngModel]="stringArrayValue(key)" (ngModelChange)="setStringArrayValue(key, $event)" />
            </div>
          </div>

          <button type="submit" class="save-btn" [disabled]="saving || mediaUploading">
            {{ saving ? 'Saving...' : (isPasscodeStep ? 'Save Step 1' : (isGreetingStep ? 'Save Step 2' : (isBalloonsStep ? 'Save Step 3' : (isMomentsStep ? 'Save Step 6' : (isGalleryStep ? 'Save Step 10' : 'Save Step to DB'))))) }}
          </button>
        </form>

        <div class="image-preview-overlay" *ngIf="bouquetPreviewOpen" (click)="closeBouquetPreview()"
          (keydown.escape)="closeBouquetPreview()" role="presentation">
          <section class="image-preview-dialog" role="dialog" aria-modal="true" aria-label="Bouquet image preview"
            (click)="$event.stopPropagation()">
            <button type="button" class="image-preview-close" (click)="closeBouquetPreview()" aria-label="Close image preview">×</button>
            <img [src]="formState['imageUrl']" alt="Current bouquet image" />
            <p>Current bouquet image</p>
          </section>
        </div>

        <div class="moments-modal-backdrop" *ngIf="momentsManagerOpen" (click)="closeMomentsManager()"
          (keydown.escape)="closeMomentsManager()" role="presentation">
          <section class="moments-modal" role="dialog" aria-modal="true" [attr.aria-label]="isGalleryStep ? 'Manage gallery photos' : 'Manage moment photos'"
            (click)="$event.stopPropagation()">
            <header class="moments-modal-header">
              <div><span>STEP {{ isGalleryStep ? '10' : '6' }} · PHOTO GALLERY</span><h3>{{ isGalleryStep ? 'Manage gallery photos' : 'Manage your moments' }}</h3><p>{{ momentPhotos.length }} photos saved{{ isGalleryStep ? ' · 3–15 required' : ' · maximum 15' }}</p></div>
              <button type="button" class="moments-close-button" (click)="closeMomentsManager()" aria-label="Close photo manager">×</button>
            </header>
            <div class="moments-photo-list" *ngIf="momentPhotos.length; else noMomentPhotos">
              <article class="moment-edit-card" *ngFor="let photo of momentPhotos; let i = index">
                <img [src]="isGalleryStep ? galleryPhotoSrc(photo.url) : photo.url" [alt]="photo.caption || ('Moment ' + (i + 1))"
                  (error)="fallbackGalleryPhoto($event, i)" />
                <div class="moment-edit-fields">
                  <label [for]="'moment-caption-' + i">Photo {{ i + 1 }} caption</label>
                  <input type="text" [id]="'moment-caption-' + i" [name]="'momentCaption' + i"
                    [(ngModel)]="photo.caption" placeholder="Add a memory caption" />
                  <div class="moment-edit-actions">
                    <button type="button" class="moment-save-button" [disabled]="momentActionBusy" (click)="saveMomentPhotoEdits()">Save caption</button>
                    <label class="moment-replace-button" [for]="'moment-replace-' + i">Replace photo</label>
                    <input [id]="'moment-replace-' + i" class="file-input" type="file" accept="image/png,image/jpeg"
                      [disabled]="momentActionBusy" (change)="replaceMomentPhoto($event, i)" />
                    <span class="gallery-required-photo" *ngIf="isGalleryStep && i < 3">Required photo</span>
                    <button type="button" class="moment-delete-button" *ngIf="!isGalleryStep || i >= 3" [disabled]="momentActionBusy" (click)="deleteMomentPhoto(i)">Delete</button>
                  </div>
                </div>
              </article>
            </div>
            <ng-template #noMomentPhotos><p class="moments-empty">{{ isGalleryStep ? 'Add at least 3 PNG or JPG photos to build the final gallery.' : 'No photos yet. Add PNG or JPG images to build this gallery.' }}</p></ng-template>
            <div class="moments-modal-footer">
              <button type="button" class="moments-upload-button" (click)="triggerMomentUpload()" [disabled]="momentActionBusy || momentPhotos.length >= 15">{{ momentPhotos.length >= 15 ? 'Photo limit reached' : 'Add more photos' }}</button>
            </div>
          </section>
        </div>

        <!-- HEART QR FOR WHATSAPP -->
        <app-heart-qr-share [uniqueId]="uniqueId"></app-heart-qr-share>
      </div>
    </div>
  `,
  styles: [`
    .workspace {
      position:relative;
      isolation:isolate;
      min-height: 100vh;
      min-height:100svh;
      padding: clamp(12px,2.4vw,30px);
      overflow:hidden;
      background:radial-gradient(ellipse at 8% 5%,#ffd7ec 0,transparent 32%),radial-gradient(ellipse at 91% 8%,#e8d4ff 0,transparent 31%),radial-gradient(ellipse at 50% 100%,#ffc1df 0,transparent 40%),linear-gradient(145deg,#fae9f3,#f8e4f0 54%,#eee5fa);
    }
    .workspace,.workspace * { box-sizing:border-box; }
    .workspace :is(button,a,input,select,label) { touch-action:manipulation; }
    .form-alert { position:fixed; z-index:2000; top:max(14px,env(safe-area-inset-top)); right:clamp(12px,2vw,26px); display:grid; grid-template-columns:34px minmax(0,1fr) 34px; align-items:center; gap:10px; width:min(440px,calc(100vw - 24px)); min-height:58px; padding:10px 12px; border:1px solid; border-radius:15px; box-shadow:0 14px 36px #30172b2b; backdrop-filter:blur(14px); animation:workspace-arrive .24s ease both; }
    .form-alert.alert-success { border-color:#b8dfc8; background:#f1fff6f2; color:#236b45; }
    .form-alert.alert-error { border-color:#f0bdca; background:#fff4f7f5; color:#9b2d4b; }
    .form-alert-icon { display:grid; place-items:center; width:32px; height:32px; border-radius:50%; background:#dff4e7; font-weight:900; }
    .alert-error .form-alert-icon { background:#ffe1e8; }
    .form-alert p { margin:0; font-size:.82rem; font-weight:700; line-height:1.4; overflow-wrap:anywhere; }
    .form-alert button { display:grid; place-items:center; width:32px; height:32px; border:1px solid currentColor; border-radius:50%; background:#fff9; color:inherit; font-size:1.2rem; line-height:1; cursor:pointer; }
    .party-backdrop { position:absolute; z-index:-1; inset:0; overflow:hidden; pointer-events:none; }
    .spark { position:absolute; color:#fff; font-style:normal; font-size:clamp(17px,2.2vw,31px); text-shadow:0 0 13px #ff6ab9a8; animation:party-sparkle 3.8s ease-in-out infinite; }
    .spark-a { top:17%; left:7%; color:#fff9bf; }.spark-b { top:37%; right:7%; animation-delay:-1s; }.spark-c { top:65%; left:14%; color:#ff8bc7; animation-delay:-2s; }.spark-d { top:25%; right:20%; color:#ffc34e; font-size:14px; animation-delay:-.8s; }.spark-e { bottom:12%; right:18%; color:#fff4b7; animation-delay:-2.8s; }.spark-f { top:72%; right:5%; color:#dc8aff; font-size:13px; animation-delay:-1.7s; }
    .side-balloon { position:absolute; top:14%; right:4%; width:66px; height:82px; border-radius:52% 48% 50% 50%; background:radial-gradient(ellipse at 30% 23%,#ffffffc9 0 5%,transparent 18%),linear-gradient(135deg,#ff79be,#dc1685 68%,#9e25bb); box-shadow:inset -8px -9px 14px #7d147536,0 12px 25px #8c2f8b24; animation:decor-float 5s ease-in-out infinite; }
    .side-balloon::after { position:absolute; bottom:-54px; left:50%; width:1px; height:55px; content:""; background:#9b58a877; }
    .balloon-b { top:22%; right:1%; width:56px; height:69px; background:radial-gradient(ellipse at 30% 23%,#fffbd2 0 5%,transparent 18%),linear-gradient(135deg,#ffe28b,#e99a09 70%,#ba5e0a); animation-delay:-1.6s; }
    .balloon-c { top:27%; right:6.8%; width:58px; height:73px; background:radial-gradient(ellipse at 30% 23%,#ffffffd9 0 5%,transparent 18%),linear-gradient(135deg,#d391ff,#8e42de 70%,#5823ac); animation-delay:-3.1s; }
    .top-bar {
      max-width: 1120px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      background:linear-gradient(110deg,#ffffffed,#fff9fdea);
      padding: 12px 18px;
      border-radius: 18px;
      border:1px solid #ffffff;
      box-shadow:0 12px 32px #71304f14,inset 0 1px 0 #fff;
      backdrop-filter:blur(12px);
    }
    .badge {
      background: #ffe3ec;
      color: #b5174c;
      font-weight: 700;
      font-size: 0.78rem;
      padding: 4px 10px;
      border-radius: 999px;
      margin-right: 10px;
    }
    .meta {
      color: #7a2236;
      font-size: 0.88rem;
    }
    .launch-link {
      text-decoration: none;
      color: #fff;
      font-weight: 600;
      font-size: 0.84rem;
      padding: 8px 14px;
      border-radius: 999px;
      background: linear-gradient(135deg, #ff1e68 0%, #e6004c 100%);
    }
    .carousel-bar {
      width:min(1120px,100%);
      max-width: 1120px;
      margin: 0 auto 20px;
      display: flex;
      align-items: center;
      gap: 8px;
      background:rgba(255,255,255,.8);
      padding: 8px;
      border-radius: 999px;
      border:1px solid #ffffff;
      box-shadow:0 9px 24px #71304f12,inset 0 1px 0 #fff;
      backdrop-filter:blur(12px);
      overflow:hidden;
    }
    .nav-arrow {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid #ff9ebb;
      background: #fff;
      color: #b5174c;
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      flex-shrink: 0;
    }
    .steps-track {
      display: flex;
      min-width:0;
      gap: 8px;
      overflow-x: auto;
      overflow-y: hidden;
      scrollbar-width: thin;
      scrollbar-color: #bd6d96 #f8eaf1;
      scrollbar-gutter: stable;
      scroll-padding-inline: 10px;
      padding: 10px 8px 8px;
      flex: 1;
    }
    .steps-track::-webkit-scrollbar { height:7px; }
    .steps-track::-webkit-scrollbar-track { border-radius:99px; background:#f8eaf1; }
    .steps-track::-webkit-scrollbar-thumb { border:1px solid #f8eaf1; border-radius:99px; background:#bd6d96; }
    .steps-track::-webkit-scrollbar-thumb:hover { background:#963d6b; }
    .step-item { position:relative; flex:none; }.step-state { display:grid; place-items:center; min-width:17px; height:17px; padding:0 3px; border-radius:99px; background:#f7e8ef; color:#8f3c66; font-size:.65rem; }.step-chip.active .step-state { background:#ffffff35; color:white; }.step-chip:disabled { opacity:.42; cursor:not-allowed; }.not-selected .step-chip { border-style:dashed; color:#866d7c; }.step-item:not(.not-selected) .step-chip { padding-right:35px; }.remove-step { position:absolute; top:50%; right:6px; z-index:2; display:grid; place-items:center; width:19px; height:19px; padding:0; transform:translateY(-50%); border:1px solid #fff; border-radius:50%; background:#943b63; color:#fff; font-size:.78rem; line-height:1; cursor:pointer; box-shadow:0 2px 6px #57213f25; transition:transform .16s ease,background .16s ease,box-shadow .16s ease; }.remove-step:hover { transform:translateY(-50%) scale(1.12); background:#762949; box-shadow:0 3px 9px #57213f35; }.remove-step:focus-visible { outline:2px solid #943b63; outline-offset:2px; }
    .step-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1.5px solid #ffc2d4;
      background: #fff;
      color: #7a2236;
      font-weight: 600;
      font-size: 0.84rem;
      padding: 8px 16px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
    }
    .step-chip.active {
      background: linear-gradient(135deg, #ff1e68 0%, #e6004c 100%);
      color: #fff;
      border-color: transparent;
    }
    .grid-layout {
      max-width: 1120px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: minmax(0,1.28fr) minmax(300px,.72fr);
      gap: 20px;
      align-items: start;
    }
    .form-card {
      background:linear-gradient(145deg,#ffffffed,#fffaffeb);
      border:1px solid #ffffff;
      border-radius: 22px;
      padding: 22px;
      box-shadow:0 22px 55px #71304f18,0 3px 12px #71304f0a,inset 0 1px 0 #fff;
      backdrop-filter:blur(12px);
    }
    .form-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .form-head h2 {
      font-family: 'Caveat', cursive;
      font-size: 2.1rem;
      color: #7a2236;
      margin: 0;
    }
    .preview-step-btn {
      border: 1.5px solid #ff1e68;
      background: #fff5f8;
      color: #b5174c;
      font-weight: 600;
      font-size: 0.8rem;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
    }
    .toggle-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.86rem;
      font-weight: 600;
      color: #7a2236;
      margin-bottom: 14px;
    }
    .field {
      margin-bottom: 12px;
    }
    .field label {
      display: block;
      font-size: 0.78rem;
      font-weight: 600;
      color: #7a2236;
      margin-bottom: 4px;
    }
    .field input, .field textarea {
      width: 100%;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1.5px solid #ffccd5;
      background: #fff9fb;
      font-size: 0.9rem;
      box-sizing: border-box;
    }
    .save-btn {
      width: 100%;
      border: none;
      border-radius: 18px;
      padding: 12px 16px;
      font-size: 0.92rem;
      font-weight: 600;
      color: #fff;
      background: linear-gradient(135deg, #ff1e68 0%, #e6004c 100%);
      cursor: pointer;
    }
    .status-msg {
      color: #157347;
      font-size: 0.82rem;
      font-weight: 600;
      margin: 6px 0;
    }
    .product-form {
      --vault-ink: #291b28;
      --vault-muted: #776873;
      --vault-accent: #8f3c66;
      --vault-accent-dark: #71304f;
      --vault-border: #e8dfe6;
      min-width: 0;
      padding: clamp(14px, 2vw, 20px);
      border: 1px solid var(--vault-border);
      border-radius: 22px;
      box-shadow: 0 14px 34px #39223812, 0 2px 6px #39223808;
    }
    .product-form .form-head {
      margin-bottom: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--vault-border);
    }
    .product-form h2 {
      font-family: inherit;
      font-size: clamp(1.35rem, 3vw, 1.8rem);
      color: var(--vault-ink);
      letter-spacing: -0.035em;
    }
    .product-form .field-head {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 30px;
      margin-bottom: 6px;
    }
    .product-form .field-head label {
      margin: 0;
      color: var(--vault-ink);
      font-size: 0.84rem;
      font-weight: 650;
    }
    .product-form .availability {
      padding: 7px 10px;
      border: 1px solid var(--vault-border);
      border-radius: 12px;
      background: linear-gradient(135deg, #fbf7fa, #f7f1f5);
    }
    .product-form .field {
      margin: 0 0 7px;
      padding: 8px 10px 9px;
      border: 1px solid #eee5eb;
      border-radius: 11px;
      background: #fff;
      box-shadow: 0 2px 6px #39223808;
    }
    .product-form.passcode-form .field.compact-field,
    .product-form.greeting-form .field.compact-field,
    .product-form.bouquet-form .field.compact-field,
    .product-form.cake-form .field.compact-field,
    .product-form.moments-form .field.compact-field,
    .product-form.letter-form .field.compact-field,
    .product-form.proposal-form .field.compact-field,
    .product-form.coupon-form .field.compact-field,
    .product-form.gallery-form .field.compact-field {
      display: inline-block;
      width: calc(50% - 8px);
      margin-right: 6px;
      vertical-align: top;
    }
    .product-form.passcode-form .field.compact-field input[type='text'],
    .product-form.passcode-form .field.compact-field select,
    .product-form.greeting-form .field.compact-field input[type='text'],
    .product-form.greeting-form .field.compact-field select,
    .product-form.bouquet-form .field.compact-field input[type='text'],
    .product-form.bouquet-form .field.compact-field select,
    .product-form.cake-form .field.compact-field input[type='text'],
    .product-form.cake-form .field.compact-field select,
    .product-form.moments-form .field.compact-field input[type='text'],
    .product-form.moments-form .field.compact-field select,
    .product-form.letter-form .field.compact-field input[type='number'],
    .product-form.letter-form .field.compact-field input[type='text'],
    .product-form.proposal-form .field.compact-field input[type='text'],
    .product-form.coupon-form .field.compact-field input[type='text'],
    .product-form.gallery-form .field.compact-field input[type='text'] {
      min-height: 39px;
      padding: 7px 9px;
      font-size: .82rem;
    }
    .proposal-form .object-field-list {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
      margin-top: 8px;
    }
    .proposal-form .nested-field {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 6px 9px;
      min-width: 0;
      padding: 8px 10px;
      border: 1px solid #f0e2ec;
      border-radius: 11px;
      background: linear-gradient(140deg, #fff, #fff8fc);
    }
    .proposal-form .nested-field .field-head { display: contents; }
    .proposal-form .nested-field .field-head label { margin: 0; }
    .proposal-form .nested-field .field-reset { grid-column: 2; grid-row: 1; width: 31px; height: 31px; }
    .proposal-form .nested-field input[type='text'] { grid-column: 1 / -1; min-width: 0; min-height: 40px; }
    .proposal-form .nested-field input[type='color'] {
      grid-column: 1 / -1;
      width: 100%;
      height: 44px;
      padding: 4px;
      border: 1px solid #ead7e4;
      border-radius: 10px;
      background: #fff;
      cursor: pointer;
    }
    .proposal-form .nested-field input[type='checkbox'] { grid-column: 1 / -1; justify-self: start; width: 20px; height: 20px; accent-color: #a52f78; }
    .proposal-form .field > textarea { min-height: 88px; resize: vertical; line-height: 1.5; }
    .gallery-form .field > textarea { min-height: 78px; resize: vertical; line-height: 1.5; }
    .coupon-form .object-list-editor { display:grid; gap:10px; }
    .coupon-form .object-item-card {
      display:grid;
      grid-template-columns:repeat(2, minmax(0, 1fr));
      gap:9px;
      padding:12px;
      border:1px solid #f0dfeb;
      border-radius:14px;
      background:linear-gradient(145deg,#fff,#fff8fc);
      box-shadow:0 4px 12px #71304f0a;
    }
    .coupon-form .object-item-heading { grid-column:1 / -1; margin:0; }
    .coupon-form .coupon-accordion-toggle {
      display:flex;
      align-items:center;
      gap:10px;
      width:100%;
      min-height:48px;
      padding:10px 12px;
      border:1px solid #f0d9e8;
      border-radius:11px;
      background:linear-gradient(110deg,#fff7fb,#f7f0ff);
      color:#542546;
      text-align:left;
      cursor:pointer;
    }
    .coupon-form .coupon-accordion-name { flex:1; overflow:hidden; font-weight:700; text-overflow:ellipsis; white-space:nowrap; }
    .coupon-form .coupon-accordion-state { color:#9b527a; font-size:.72rem; font-weight:650; white-space:nowrap; }
    .coupon-form .coupon-accordion-toggle i { color:#9c3c70; transition:transform .18s ease; }
    .coupon-form .coupon-accordion-toggle[aria-expanded='true'] { border-color:#dbaecb; background:linear-gradient(110deg,#fff0f8,#f4eaff); }
    .coupon-form .nested-field[hidden] { display:none!important; }
    .coupon-form .coupon-field-icon { grid-column:1; grid-row:2; }
    .coupon-form .coupon-field-title { grid-column:1 / -1; grid-row:3; }
    .coupon-form .coupon-field-description { grid-column:1 / -1; grid-row:4; }
    .coupon-form .coupon-field-code { grid-column:2; grid-row:2; }
    .coupon-form .nested-field { min-width:0; padding:8px; border:1px solid #f0e5ed; border-radius:10px; background:#ffffffd9; }
    .coupon-form .nested-field .field-head { gap:6px; }
    .coupon-form .nested-field .field-head label { min-width:0; font-size:.75rem; }
    .coupon-form .nested-field .field-reset { flex:0 0 30px; width:30px; height:30px; }
    .coupon-form .nested-field input[type='text'] { width:100%; min-width:0; min-height:40px; padding:8px; border:1px solid #ead7e4; border-radius:9px; background:#fff; }
    .product-form .field:focus-within {
      border-color: #d9bdcd;
      box-shadow: 0 5px 14px #71304f10;
    }
    .product-form .toggle-row {
      margin: 0;
      color: var(--vault-ink);
      font-size: 0.87rem;
      font-weight: 600;
    }
    .product-form .field-help {
      margin: 8px 2px 12px;
      color: var(--vault-muted);
      font-size: 0.82rem;
      line-height: 1.45;
    }
    .product-form .field-reset {
      flex-shrink: 0;
      margin-left: auto;
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      padding: 0;
      border: 1px solid #eadfe6;
      border-radius: 8px;
      background: #fbf8fa;
      color: var(--vault-accent);
      font: inherit;
      font-size: 0.82rem;
      font-weight: 650;
      cursor: pointer;
    }
    .product-form .field-reset:hover:not(:disabled) {
      background: #f5eaf0;
      border-color: #ead8e2;
    }
    .product-form .field-reset:disabled {
      color: #9a8d96;
      cursor: default;
    }
    .product-form .field input[type='checkbox'],
    .product-form .availability input {
      width: 16px;
      height: 16px;
      flex: none;
      margin: 0;
      accent-color: var(--vault-accent);
    }
    .product-form .field input[type='text'],
    .product-form .field input[type='number'] {
      display: block;
      min-height: 42px;
      border: 1px solid var(--vault-border);
      border-radius: 10px;
      background: linear-gradient(180deg, #fff, #fdfbfd);
      color: var(--vault-ink);
      font-family: inherit;
      line-height: 1.45;
      transition: border-color 160ms ease, box-shadow 160ms ease, background 160ms ease;
    }
    .product-form select {
      width: 100%;
      min-height: 38px;
      padding: 7px 10px;
      border: 1px solid var(--vault-border);
      border-radius: 12px;
      background: #fff;
      color: var(--vault-ink);
      font: inherit;
      font-size: 0.9rem;
    }
    .product-form input::placeholder {
      color: #948591;
      opacity: 1;
    }
    .product-form :is(input[type='text'], input[type='number'], select):focus {
      border-color: #b77a99;
      box-shadow: 0 0 0 3px #8f3c6617;
      background: #fff;
      outline: 0;
    }
    .product-form :is(input, select, button):focus-visible {
      outline: 2px solid var(--vault-accent);
      outline-offset: 3px;
    }
    .product-form .save-btn {
      min-height: 42px;
      margin-top: 8px;
      border-radius: 13px;
      background: linear-gradient(135deg, var(--vault-accent), var(--vault-accent-dark));
      box-shadow: 0 8px 18px #71304f25;
      transition: transform 160ms ease, box-shadow 160ms ease;
    }
    .product-form .save-btn:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 11px 22px #71304f30;
    }
    .product-form .field:has(.balloon-editor-list) {
      padding: 8px;
    }
    .balloon-editor-card {
      margin-top: 8px;
      padding: 10px;
      border: 1px solid var(--vault-border);
      border-radius: 11px;
      background: #fcf9fb;
    }
    .balloon-editor-heading,
    .balloon-color-row,
    .background-colors label {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .balloon-editor-heading { margin-bottom: 7px; }
    .balloon-number {
      color: var(--vault-ink);
      font-size: 0.82rem;
      font-weight: 700;
    }
    .product-form .balloon-editor-card > label,
    .background-colors label span {
      display: block;
      margin: 6px 0 3px;
      color: var(--vault-muted);
      font-size: 0.72rem;
      font-weight: 650;
    }
    .product-form .balloon-editor-card > input {
      width: 100%;
      min-height: 36px;
      padding: 7px 9px;
      border: 1px solid var(--vault-border);
      border-radius: 9px;
      background: #fff;
      color: var(--vault-ink);
      font: inherit;
      font-size: 0.83rem;
    }
    .balloon-color-row { flex-wrap: wrap; margin-top: 8px; }
    .balloon-color-row label,
    .background-colors label {
      color: var(--vault-muted);
      font-size: 0.72rem;
    }
    .balloon-color-row input[type='color'],
    .background-colors input[type='color'] {
      width: 30px;
      height: 28px;
      padding: 2px;
      border: 1px solid var(--vault-border);
      border-radius: 7px;
      background: #fff;
    }
    .background-colors { display: flex; flex-wrap: wrap; gap: 7px; padding-top: 6px; }
    .background-colors label {
      padding: 5px 8px;
      border: 1px solid var(--vault-border);
      border-radius: 9px;
      background: #fcf9fb;
    }
    .background-colors label span { margin: 0; }
    .bouquet-upload {
      display: grid;
      gap: 8px;
    }
    .bouquet-form .bouquet-upload {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: center;
    }
    .bouquet-form .media-preview,
    .bouquet-form .upload-hint,
    .bouquet-form .upload-error { grid-column: 1 / -1; }
    .bouquet-form .bouquet-preview-trigger,
    .bouquet-form .upload-button { width: 100%; min-height: 44px; }
    .moments-manager { display:grid; gap:9px; }
    .moments-manager-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px; }
    .moments-open-button,.moments-upload-button { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:44px; padding:10px 13px; border:1px solid #e8cde0; border-radius:12px; background:linear-gradient(135deg,#fff,#fff4fb); color:#74375e; font:inherit; font-size:.8rem; font-weight:750; cursor:pointer; }
    .moments-open-button span { display:inline-grid; place-items:center; min-width:23px; height:23px; padding:0 6px; border-radius:999px; background:#f6e5f0; color:#9b3c74; }
    .moments-upload-button { border-color:#e6c9e2; background:linear-gradient(120deg,#fff6fb,#f1eaff); color:#80416e; box-shadow:0 4px 13px #9d3f9910; transition:transform .18s ease,box-shadow .18s ease,background .18s ease,border-color .18s ease; }
    .moments-upload-button:hover:not(:disabled) { border-color:#dcb6d6; background:linear-gradient(120deg,#ffeff8,#eae0ff); color:#71345f; }
    .moments-upload-button:hover:not(:disabled),.moments-open-button:hover { transform:translateY(-1px); box-shadow:0 8px 18px #71304f1c; }
    .moments-upload-button:disabled { opacity:.55; cursor:wait; }
    .moments-upload-button.upload-disabled { opacity:.55; cursor:not-allowed; }
    .moments-modal-backdrop { position:fixed; z-index:1100; inset:0; display:grid; place-items:center; padding:16px; background:#251124aa; backdrop-filter:blur(7px); }
    .moments-modal { display:grid; grid-template-rows:auto minmax(0,1fr) auto; gap:13px; width:min(760px,100%); max-height:min(88svh,900px); padding:18px; overflow:hidden; border:1px solid #efd4e6; border-radius:22px; background:linear-gradient(145deg,#fff,#fff7fc 60%,#f7f0ff); box-shadow:0 24px 80px #180b1d55; animation:workspace-arrive .22s ease both; }
    .moments-modal-header { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
    .moments-modal-header>div { display:grid; gap:4px; }
    .moments-modal-header span { color:#a34b7f; font-size:.63rem; font-weight:850; letter-spacing:.12em; }
    .moments-modal-header h3 { margin:0; color:#44223f; font:700 clamp(1.35rem,4vw,1.8rem) Georgia,serif; }
    .moments-modal-header p { margin:0; color:#806d83; font-size:.8rem; }
    .moments-close-button { flex:0 0 auto; display:grid; place-items:center; width:40px; height:40px; border:1px solid #ead7e5; border-radius:50%; background:#fff; color:#704265; font-size:1.35rem; cursor:pointer; }
    .moments-photo-list { display:grid; align-content:start; gap:10px; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:2px 5px 4px 2px; }
    .moment-edit-card { display:grid; grid-template-columns:110px minmax(0,1fr); gap:13px; padding:11px; border:1px solid #ecdae9; border-radius:15px; background:#fff; box-shadow:0 5px 14px #71304f0b; }
    .moment-edit-card>img { width:110px; height:110px; border-radius:11px; background:#faf3f8; object-fit:cover; }
    .moment-edit-fields { display:grid; align-content:center; gap:7px; min-width:0; }
    .moment-edit-fields>label { color:#563c54; font-size:.75rem; font-weight:750; }
    .moment-edit-fields>input { width:100%; min-height:40px; padding:8px 10px; border:1px solid #e8d6e5; border-radius:10px; background:#fffafd; font:inherit; font-size:.82rem; }
    .moment-edit-actions { display:flex; flex-wrap:wrap; gap:7px; }
    .moment-edit-actions button,.moment-replace-button { display:inline-flex; align-items:center; justify-content:center; min-height:36px; padding:7px 10px; border:1px solid #e7d4e4; border-radius:9px; background:#fff; color:#704265; font:inherit; font-size:.7rem; font-weight:750; cursor:pointer; }
    .gallery-required-photo { display:inline-flex; align-items:center; min-height:36px; padding:7px 10px; border:1px solid #d8eadf; border-radius:9px; background:#f1faf4; color:#32744c; font-size:.68rem; font-weight:750; }
    .moment-save-button { border-color:#dab9d4!important; background:#fff5fb!important; }
    .moment-replace-button { background:#f5effa; }
    .moment-delete-button { border-color:#f1ccd5!important; color:#a33451!important; }
    .moment-edit-actions button:disabled { opacity:.55; cursor:wait; }
    .moments-empty { margin:0; padding:24px 12px; color:#806d83; text-align:center; }
    .moments-modal-footer { display:grid; gap:8px; padding-top:10px; border-top:1px solid #eddfeb; }
    .moments-modal-footer .moments-upload-button { justify-self:end; }
    .bouquet-preview-trigger {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: fit-content;
      max-width: 100%;
      min-height: 42px;
      padding: 9px 14px;
      border: 1px solid var(--vault-border);
      border-radius: 11px;
      background: linear-gradient(135deg, #fff, #fbf1f8);
      color: var(--vault-accent-dark);
      font: inherit;
      font-size: .82rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 12px #71304f10;
      transition: transform .18s ease, box-shadow .18s ease, background .18s ease;
    }
    .bouquet-preview-trigger:hover { transform: translateY(-1px); background: #fff; box-shadow: 0 7px 18px #71304f18; }
    .bouquet-image-preview {
      overflow: hidden;
      display: grid;
      place-items: center;
      min-height: 120px;
      border: 1px solid var(--vault-border);
      border-radius: 12px;
      background: #faf6f9;
    }
    .bouquet-image-preview img {
      display: block;
      max-width: 100%;
      max-height: 220px;
      object-fit: contain;
    }
    .media-preview {
      display: block;
      width: min(100%, 360px);
      max-height: 240px;
      border: 1px solid var(--vault-border);
      border-radius: 12px;
      background: #fff;
      object-fit: contain;
    }
    audio.media-preview { width: min(100%, 420px); max-height: none; }
    .gallery-background-preview { display: block; width: min(100%, 420px); max-height: 180px; object-fit: cover; border-radius: 12px; }
    .image-preview-overlay {
      position: fixed;
      z-index: 1000;
      inset: 0;
      display: grid;
      place-items: center;
      padding: 20px;
      background: #241020a8;
      backdrop-filter: blur(7px);
      animation: workspace-arrive .18s ease-out both;
    }
    .image-preview-dialog {
      position: relative;
      display: grid;
      justify-items: center;
      gap: 12px;
      width: min(720px, 100%);
      max-height: min(88svh, 820px);
      padding: 18px;
      overflow: auto;
      border: 1px solid #f0d4e5;
      border-radius: 22px;
      background: linear-gradient(145deg, #fff, #fff7fc);
      box-shadow: 0 24px 80px #180b1d55;
    }
    .image-preview-dialog img {
      display: block;
      width: auto;
      max-width: 100%;
      max-height: calc(88svh - 100px);
      object-fit: contain;
      border-radius: 14px;
    }
    .image-preview-dialog p { margin: 0; color: var(--vault-muted); font-size: .82rem; }
    .image-preview-close {
      position: sticky;
      top: 0;
      justify-self: end;
      z-index: 1;
      width: 40px;
      height: 40px;
      margin-bottom: -40px;
      border: 1px solid var(--vault-border);
      border-radius: 50%;
      background: #fff;
      color: var(--vault-accent-dark);
      font-size: 1.35rem;
      cursor: pointer;
    }
    .upload-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 40px;
      padding: 8px 12px;
      border: 1px solid var(--vault-border);
      border-radius: 10px;
      background: #f8f0f5;
      color: var(--vault-accent-dark);
      font-size: 0.84rem;
      font-weight: 650;
      cursor: pointer;
    }
    .upload-button:hover { background: #f1e3ec; }
    .file-input {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      clip-path: inset(50%);
    }
    .upload-hint,
    .upload-error {
      margin: 0;
      color: var(--vault-muted);
      font-size: 0.76rem;
    }
    .upload-error { color: #a1284c; }
    .upload-success { margin:0; color:#28764c; font-size:.78rem; font-weight:750; }
    .product-form { --vault-accent:#a52f86; --vault-accent-dark:#632886; --vault-border:#eddaea; min-width:0; animation:workspace-arrive .5s cubic-bezier(.2,.75,.25,1) both; }
    .product-form .form-head h2 { background:linear-gradient(100deg,#4b087d,#a018a3 65%,#df176f); background-clip:text; -webkit-background-clip:text; color:transparent; }
    .step-addon-accordion { width:min(1120px,100%); margin:-7px auto 15px; overflow:hidden; border:1px solid #e9c8dc; border-radius:16px; background:linear-gradient(110deg,#fff8fc,#f6f0ff); box-shadow:0 7px 20px #71304f10; }
    .step-addon-accordion-summary { display:flex; align-items:center; gap:12px; min-height:64px; padding:12px 16px; cursor:pointer; list-style:none; }
    .step-addon-accordion-summary::-webkit-details-marker { display:none; }
    .addon-accordion-heading { display:grid; gap:4px; min-width:0; margin-right:auto; }
    .addon-accordion-heading strong { color:#2e8053; font-size:.72rem; letter-spacing:.1em; }
    .addon-accordion-heading small { color:#776873; font-size:.76rem; }
    .addon-accordion-count { padding:6px 10px; border:1px solid #c9e5d6; border-radius:999px; background:#eef9f2; color:#28764c; font-size:.7rem; font-weight:750; white-space:nowrap; }
    .addon-accordion-chevron { color:#668877; transition:transform .2s ease; }
    .step-addon-accordion[open] .addon-accordion-chevron { transform:rotate(180deg); }
    .step-addon-list { display:grid; gap:9px; padding:0 12px 12px; animation:workspace-arrive .2s ease both; }
    .step-addon-list .step-addon-pending { width:100%; margin:0; box-shadow:none; }
    .step-addon-pending { display:grid; grid-template-columns:42px minmax(0,1fr) auto; align-items:center; gap:12px; width:min(1120px,100%); box-sizing:border-box; margin:-7px auto 15px; padding:13px 15px; border:1px solid #e9c8dc; border-radius:15px; background:linear-gradient(110deg,#fff8fc,#f6f0ff); box-shadow:0 7px 20px #71304f10; }
    .pending-addon-icon { display:grid; place-items:center; width:42px; height:42px; border-radius:13px; background:#f8e7f1; color:#973f70; }.step-addon-pending.addon-paid { border-color:#c9e5d6; background:linear-gradient(110deg,#f7fff9,#f5fbff); }.addon-paid .pending-addon-icon { background:#e7f6ed; color:#2e8053; }.addon-paid .pending-addon-copy>span { color:#2e8053; }.pending-addon-status { padding:7px 10px; border:1px solid #c9e5d6; border-radius:999px; background:#eef9f2; color:#28764c; font-size:.68rem; font-weight:800; white-space:nowrap; }
    .pending-addon-copy { display:grid; gap:7px; min-width:0; }
    .pending-addon-edit { min-height:38px; padding:8px 12px; border:1px solid #e5c5d9; border-radius:10px; background:#fff; color:#853b66; font-size:.72rem; font-weight:750; cursor:pointer; }
    .step-addon-toolbar { display:flex; align-items:center; flex-wrap:wrap; gap:10px; width:min(1120px,100%); margin:-7px auto 15px; padding:0 5px; }
    .step-addon-open { display:inline-flex; align-items:center; gap:8px; min-height:42px; padding:9px 14px; border:1px solid #dcb5d2; border-radius:12px; background:linear-gradient(110deg,#fff,#fff5fc); color:#843b70; font-size:.79rem; font-weight:800; box-shadow:0 6px 16px #71304f10; cursor:pointer; transition:transform .18s ease,box-shadow .18s ease; }
    .step-addon-open:hover { transform:translateY(-2px); box-shadow:0 10px 20px #71304f18; }
    .step-addon-toolbar>span { color:#806d83; font-size:.72rem; }
    .step-addon-editor { width:min(1120px,100%); margin:0 auto 16px; padding:17px; border:1px solid #ebd5e7; border-radius:18px; background:linear-gradient(140deg,#fff,#fff7fc 58%,#f7f0ff); box-shadow:0 12px 28px #71304f11; animation:workspace-arrive .28s ease both; }
    .step-addon-editor-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:13px; }.step-addon-editor-heading>span { display:grid; gap:4px; }.step-addon-editor-heading small { color:#9d5d87; font-size:.6rem; font-weight:850; letter-spacing:.12em; }.step-addon-editor-heading strong { color:#4b2454; font:600 1.08rem Georgia,serif; }.step-addon-editor-heading>button { width:35px; height:35px; border:1px solid #ebd5e7; border-radius:10px; background:#fff; color:#815375; font-size:1.2rem; cursor:pointer; }
    .step-addon-options { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; max-height:260px; overflow:auto; padding:2px; }
    .step-addon-options label { position:relative; display:grid; grid-template-columns:18px 38px minmax(0,1fr) 20px; align-items:center; gap:9px; min-height:62px; padding:9px 11px; border:1px solid #ead8e6; border-radius:13px; background:#fff; cursor:pointer; transition:transform .16s ease,border-color .16s ease,box-shadow .16s ease,background .16s ease; }
    .step-addon-options label:hover:not(.unavailable) { transform:translateY(-1px); border-color:#d4a6c8; box-shadow:0 6px 15px #71304f10; }
    .step-addon-options label.chosen { border-color:#ba67a1; background:linear-gradient(110deg,#fff4fa,#f5edff); box-shadow:inset 0 0 0 1px #ba67a122; }
    .step-addon-options label.unavailable { opacity:.48; cursor:not-allowed; background:#f7f4f6; }
    .step-addon-options input { width:17px; height:17px; margin:0; accent-color:#a52f86; }
    .addon-step-icon { display:grid; place-items:center; width:36px; height:36px; border-radius:12px; background:#f8eaf4; font-size:1.05rem; }
    .addon-step-title { display:grid; gap:3px; min-width:0; }.addon-step-title strong { color:#493347; font-size:.76rem; }.addon-step-title small { overflow:hidden; color:#8a7a88; font-size:.67rem; text-overflow:ellipsis; white-space:nowrap; }
    .addon-step-check { display:grid; place-items:center; width:19px; height:19px; border:1px solid #e5d6e2; border-radius:50%; color:transparent; font-size:.66rem; }.step-addon-options label.chosen .addon-step-check { border-color:#9a4280; background:#9a4280; color:#fff; }
    .step-addon-editor-footer { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; margin-top:13px; padding-top:12px; border-top:1px solid #f0e1ec; color:#72556d; font-size:.78rem; }.step-addon-editor-footer>span strong { color:#8d247b; font-size:.98rem; }.step-addon-editor-footer>div { display:flex; gap:8px; }.addon-cancel,.addon-submit { min-height:40px; padding:8px 13px; border-radius:10px; font-size:.75rem; font-weight:750; cursor:pointer; }.addon-cancel { border:1px solid #e8d8e5; background:#fff; color:#73596e; }.addon-submit { border:0; background:linear-gradient(105deg,#ff2587,#e400a0 52%,#8b24e2); color:#fff; box-shadow:0 7px 17px #bc16852b; }.addon-submit:disabled { opacity:.5; cursor:not-allowed; }
    .step-illustration { position:relative; display:grid; grid-template-columns:82px minmax(0,1fr) auto; align-items:center; gap:14px; min-height:108px; overflow:hidden; margin:0 0 14px; padding:12px 16px; border:1px solid #f1d9e9; border-radius:17px; background:linear-gradient(105deg,#fff6fb,#f4eaff 60%,#fff7fb); box-shadow:inset 0 1px 0 #fff,0 7px 18px #71304f0b; animation:workspace-arrive .35s ease both; }
    .step-illustration::after { position:absolute; top:-60px; right:15%; width:145px; height:145px; content:""; border-radius:50%; background:radial-gradient(circle,#fff 0,#fff8 34%,transparent 70%); pointer-events:none; }
    .scene-art { position:relative; display:grid; place-items:center; width:76px; height:76px; border:1px solid #fff; border-radius:23px; background:linear-gradient(145deg,#ffe4f3,#e8d8ff); box-shadow:0 8px 20px #9d48a51e,inset 0 1px 0 #fff; }
    .scene-icon { z-index:1; display:grid; place-items:center; width:47px; height:47px; border:1px solid #fff; border-radius:16px; background:#ffffffc9; font-size:1.65rem; box-shadow:0 4px 12px #752d7516; animation:scene-icon-float 3.4s ease-in-out infinite; }
    .scene-orbit { position:absolute; border:1px solid #d794c0aa; border-radius:50%; }.orbit-left { inset:8px 20px; transform:rotate(35deg); }.orbit-right { inset:20px 8px; transform:rotate(-35deg); }
    .scene-spark { position:absolute; z-index:2; color:#ef9b20; font-size:.9rem; font-style:normal; animation:party-sparkle 2.7s ease-in-out infinite; }.spark-left { top:6px; left:7px; }.spark-right { right:5px; bottom:7px; color:#d249a5; animation-delay:-1.2s; }.scene-heart { position:absolute; top:4px; right:4px; color:#e94991; font-size:.8rem; animation:scene-heartbeat 2s ease-in-out infinite; }
    .scene-copy { z-index:1; display:grid; gap:4px; min-width:0; }.scene-kicker { color:#9d5d87; font-size:.59rem; font-weight:850; letter-spacing:.12em; }.scene-copy strong { overflow:hidden; color:#4b2454; font:600 1rem Georgia,serif; text-overflow:ellipsis; white-space:nowrap; }.scene-copy small { color:#806d83; font-size:.72rem; line-height:1.4; }
    .scene-number { z-index:1; align-self:start; padding:6px 9px; border:1px solid #edd4e6; border-radius:99px; background:#ffffffa8; color:#985b85; font-size:.6rem; font-weight:850; letter-spacing:.07em; white-space:nowrap; }
    .scene-step2,.scene-step4,.scene-step7 { background:linear-gradient(105deg,#fff4fa,#f2e5ff 60%,#fff6fc); }.scene-step3,.scene-step5,.scene-step9 { background:linear-gradient(105deg,#fff5ee,#fff0f6 55%,#f0e9ff); }.scene-step6,.scene-step8,.scene-step10,.scene-step11,.scene-step12 { background:linear-gradient(105deg,#f2f9ff,#f4eaff 55%,#fff5fa); }
    @keyframes scene-icon-float { 0%,100% { transform:translateY(0) rotate(-3deg); } 50% { transform:translateY(-4px) rotate(3deg); } }
    @keyframes scene-heartbeat { 0%,100% { transform:scale(.9); opacity:.75; } 50% { transform:scale(1.18); opacity:1; } }
    .step-controls { display:flex; align-items:center; justify-content:flex-end; flex-wrap:wrap; gap:8px; }
    .step-controls select { min-height:40px; max-width:240px; padding:8px 32px 8px 11px; border:1px solid #edcfe3; border-radius:12px; background:linear-gradient(120deg,#fff,#fff7fc); color:#6a2864; font:600 .78rem Inter,Arial,sans-serif; box-shadow:0 4px 12px #71304f0d; }
    .remove-current-step { min-height:40px; padding:8px 11px; border:1px solid #f0d4e4; border-radius:11px; background:#fff5f9; color:#a43c6e; font-size:.74rem; font-weight:700; cursor:pointer; }
    .remove-current-step:hover:not(:disabled) { background:#fce8f1; }
    .remove-current-step:disabled { opacity:.55; cursor:wait; }
    .product-form .field { border-color:#f0e2ec; background:linear-gradient(140deg,#fff,#fffafd); box-shadow:0 5px 13px #71304f0a; transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease; }
    .product-form .field:focus-within { transform:translateY(-1px); border-color:#d9aaca; box-shadow:0 8px 18px #a52f8614; }
    .product-form .availability { background:linear-gradient(105deg,#fff4fa,#f8eaf5); border-color:#f0d9e9; }
    .product-form .save-btn { min-height:49px; border-radius:15px; background:linear-gradient(105deg,#ff2587,#e400a0 52%,#8b24e2); box-shadow:0 11px 23px #bc168538; }
    .product-form .save-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 15px 27px #bc168545; }
    .product-form .preview-step-btn,.product-form .field-reset,.upload-button { min-height:40px; touch-action:manipulation; }
    .product-form .field-reset { width:36px; height:36px; border-radius:11px; }
    .balloon-editor-card { border-color:#f0e2ec; background:linear-gradient(140deg,#fff,#fff8fc); }
    .product-form :is(input[type='text'],input[type='number'],select) { min-height:44px; }
    .workspace :is(button,a,input,select):focus-visible { outline:3px solid #a52f8655; outline-offset:3px; }
    @keyframes workspace-arrive { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
    @keyframes party-sparkle { 0%,100% { opacity:.45; transform:translateY(0) rotate(0) scale(.9); } 50% { opacity:1; transform:translateY(-9px) rotate(24deg) scale(1.12); } }
    @keyframes decor-float { 0%,100% { translate:0 0; rotate:-3deg; } 50% { translate:0 -12px; rotate:3deg; } }
    @media (max-width: 860px) {
      .grid-layout { grid-template-columns:minmax(0,1fr); max-width:720px; gap:15px; }
      .top-bar,.carousel-bar { max-width:720px; }
    }
    @media(max-width:600px) {
      .workspace { width:100%; min-height:100dvh; padding:max(10px,env(safe-area-inset-top)) 10px max(16px,env(safe-area-inset-bottom)); overflow-x:hidden; }
      .top-bar { display:grid; grid-template-columns:minmax(0,1fr); align-items:stretch; gap:11px; padding:14px; border-radius:17px; }
      .top-bar>div { display:grid; justify-items:start; gap:8px; min-width:0; }
      .badge { display:inline-flex; align-items:center; width:max-content; max-width:100%; overflow-wrap:anywhere; margin:0; padding:6px 10px; font-size:.74rem; line-height:1.25; }
      .meta { font-size:.84rem; line-height:1.35; }
      .launch-link { display:flex; align-items:center; justify-content:center; width:100%; max-width:none; min-height:44px; padding:10px 14px; border-radius:13px; font-size:.8rem; line-height:1.2; text-align:center; white-space:nowrap; box-shadow:0 7px 16px #e6004c28; }
      .carousel-bar { width:100%; gap:5px; margin-bottom:14px; padding:6px; border-radius:20px; }
      .nav-arrow { flex:0 0 34px; width:34px; height:34px; }
      .steps-track { min-height:62px; gap:6px; padding:9px 7px 7px; overscroll-behavior-inline:contain; -webkit-overflow-scrolling:touch; }
      .step-chip { min-height:42px; gap:5px; padding:8px 11px; font-size:.75rem; }
      .step-item:not(.not-selected) .step-chip { padding-right:34px; }
      .remove-step { right:5px; width:20px; height:20px; }
      .step-state { min-width:15px; height:15px; }
      .grid-layout { gap:12px; }
      .product-form { padding:15px; border-radius:19px; }
      .product-form .form-head { align-items:flex-start; }
      .product-form .form-head h2 { flex:1 1 100%; font-size:1.45rem; line-height:1.15; }
      .step-addon-accordion-summary { gap:8px; min-height:58px; padding:10px 12px; }
      .addon-accordion-heading strong { font-size:.64rem; }
      .addon-accordion-heading small { font-size:.7rem; }
      .addon-accordion-count { padding:5px 8px; font-size:.64rem; }
      .step-addon-list { gap:7px; padding:0 8px 8px; }
      .step-illustration { grid-template-columns:64px minmax(0,1fr); gap:11px; min-height:90px; padding:10px; }
      .scene-art { width:60px; height:60px; border-radius:19px; }.scene-icon { width:39px; height:39px; border-radius:13px; font-size:1.4rem; }
      .scene-number { position:absolute; top:8px; right:8px; padding:4px 7px; font-size:.54rem; }.scene-copy { padding-right:42px; }.scene-copy strong { font-size:.9rem; }.scene-copy small { font-size:.68rem; }
      .step-addon-toolbar { align-items:flex-start; flex-direction:column; margin:0 auto 12px; }.step-addon-pending { grid-template-columns:36px minmax(0,1fr); gap:9px; margin:0 auto 12px; padding:11px; }.pending-addon-icon { grid-row:1 / span 2; width:36px; height:36px; }.pending-addon-edit,.pending-addon-status { grid-column:2; justify-self:start; min-height:40px; }.pending-addon-status { display:inline-flex; align-items:center; }.step-addon-editor { padding:13px; }.step-addon-options { grid-template-columns:1fr; max-height:35vh; }.step-addon-editor-footer { align-items:stretch; flex-direction:column; }.step-addon-editor-footer>div { display:grid; grid-template-columns:1fr 1fr; }.addon-cancel,.addon-submit { min-height:44px; }
      .step-controls { width:100%; justify-content:flex-start; }
      .step-controls select { flex:1 1 100%; max-width:none; min-height:46px; font-size:16px; }
      .step-controls .preview-step-btn,.step-controls .remove-current-step { flex:1; min-height:44px; }
      .product-form .preview-step-btn { min-height:40px; }
      .product-form .field { padding:8px; }
      .product-form.passcode-form .field.compact-field { display:block; width:100%; margin-right:0; }
      .product-form.greeting-form .field.compact-field { display:block; width:100%; margin-right:0; }
      .product-form.bouquet-form .field.compact-field { display:block; width:100%; margin-right:0; }
      .product-form.cake-form .field.compact-field { display:block; width:100%; margin-right:0; }
      .product-form.moments-form .field.compact-field { display:block; width:100%; margin-right:0; }
      .product-form.letter-form .field.compact-field { display:block; width:100%; margin-right:0; }
      .product-form.proposal-form .field.compact-field { display:block; width:100%; margin-right:0; }
      .product-form.coupon-form .field.compact-field { display:block; width:100%; margin-right:0; }
      .product-form.gallery-form .field.compact-field { display:block; width:100%; margin-right:0; }
      .coupon-form .object-item-card { gap:7px; padding:9px; }
      .coupon-form .nested-field { padding:7px; }
      .proposal-form .object-field-list { gap:7px; }
      .proposal-form .nested-field { padding:7px; }
      .moments-manager-actions { grid-template-columns:1fr; }
      .moments-modal { width:100%; max-height:92svh; padding:13px; border-radius:17px; }
      .moment-edit-card { grid-template-columns:76px minmax(0,1fr); gap:9px; padding:9px; }
      .moment-edit-card>img { width:76px; height:76px; }
      .moment-edit-actions button,.moment-replace-button { min-height:38px; padding:7px 8px; font-size:.67rem; }
      .moments-modal-footer .moments-upload-button { width:100%; }
      .product-form.bouquet-form .bouquet-upload { grid-template-columns:1fr; }
      .product-form.bouquet-form .media-preview,
      .product-form.bouquet-form .upload-hint,
      .product-form.bouquet-form .upload-error { grid-column:1; }
      .product-form .field-head { gap:7px; }
      .product-form .field-head label { font-size:.8rem; }
      .product-form :is(input[type='text'],input[type='number'],select,textarea) { min-width:0; max-width:100%; font-size:16px; }
      .product-form .field,.product-form .bouquet-upload,.product-form .object-list-editor { min-width:0; }
      .product-form .media-preview { display:block; width:100%; max-width:100%; }
      .product-form .field-reset { width:38px; height:38px; }
      .balloon-color-row { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }
      .balloon-color-row label { display:grid; justify-items:start; gap:4px; }
      .balloon-color-row input[type='color'],.background-colors input[type='color'] { width:42px; height:38px; }
      .background-colors { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); }
      .background-colors label { justify-content:space-between; gap:5px; padding:6px; }
      .background-colors label span { font-size:.65rem; }
      .bouquet-image-preview { min-height:150px; }
      .upload-button { width:100%; min-height:46px; }
      .form-alert { top:max(8px,env(safe-area-inset-top)); right:8px; width:calc(100vw - 16px); grid-template-columns:30px minmax(0,1fr) 32px; gap:8px; padding:9px; }
      .form-alert p { font-size:.76rem; }
      .grid-layout > * { min-width:0; }
      .step-addon-pending,.step-addon-editor,.step-addon-accordion { width:100%; min-width:0; }
      .step-addon-pending { grid-template-columns:36px minmax(0,1fr); }
      .pending-addon-copy,.pending-addon-copy p,.pending-addon-copy small { min-width:0; overflow-wrap:anywhere; }
      .step-addon-accordion-summary { min-width:0; }
      .addon-accordion-heading { overflow-wrap:anywhere; }
      .addon-accordion-count { flex:none; }
    }
    @media(max-width:380px) {
      .proposal-form .object-field-list { grid-template-columns:1fr; }
      .coupon-form .object-item-card { grid-template-columns:1fr; }
      .coupon-form .coupon-field-icon,.coupon-form .coupon-field-title,.coupon-form .coupon-field-description,.coupon-form .coupon-field-code { grid-column:1; grid-row:auto; }
      .workspace { padding: max(8px,env(safe-area-inset-top)) 8px max(14px,env(safe-area-inset-bottom)); }
      .top-bar { padding:10px; }
      .launch-link { max-width:none; min-height:44px; font-size:.76rem; }
      .step-chip { padding:8px 9px; font-size:.7rem; }
      .step-item:not(.not-selected) .step-chip { padding-right:32px; }
      .steps-track { gap:5px; }
      .nav-arrow { flex-basis:31px; width:31px; height:31px; }
      .product-form { padding:12px; }
      .product-form .form-head h2 { font-size:1.32rem; }
      .product-form .field-head label { font-size:.76rem; }
      .step-addon-accordion-summary { gap:6px; padding:9px; }
      .addon-accordion-count { padding:4px 6px; font-size:.6rem; }
    }
    @media(prefers-reduced-motion:reduce) { .workspace *, .workspace *::before, .workspace *::after { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; } }
    .name-request-button { border:1px solid #d5adbf; background:#fff5f9; color:#71304f; padding:7px 11px; border-radius:8px; font-weight:700; cursor:pointer; }
    .name-request-dialog { width:min(420px,calc(100vw - 32px)); max-height:calc(100dvh - 32px); border:1px solid #e8c5d7; border-radius:25px; padding:0; background:#fffafc; color:#43253a; box-shadow:0 24px 90px #36162c55; overflow:auto; }
    .name-request-dialog[open] { animation:name-dialog-enter .32s cubic-bezier(.2,.78,.25,1) both; }
    .name-request-dialog::backdrop { background:#29152699; backdrop-filter:blur(6px); }
    .name-request-panel { position:relative; display:grid; gap:12px; padding:clamp(20px,5vw,30px); background:radial-gradient(ellipse at top,#fbe2ed 0%,transparent 50%),#fffafc; }
    .name-request-icon { display:grid; place-items:center; width:60px; height:60px; border-radius:20px; margin:0 auto 2px; color:#fff; font-size:1.5rem; background:linear-gradient(145deg,#d68bab,#9c426f); box-shadow:0 8px 22px #ae537b40,inset 0 1px 1px #fff8; }
    .name-request-panel h2 { margin:0; font-size:clamp(1.3rem,5vw,1.65rem); line-height:1.25; text-align:center; color:#71304f; }
    .name-request-current { margin:0 0 8px; text-align:center; color:#89677b; font-size:.85rem; overflow-wrap:anywhere; }
    .name-request-current strong { color:#71304f; }
    .name-request-panel label { font-size:.84rem; font-weight:700; color:#63374f; }
    .name-request-panel input { box-sizing:border-box; width:100%; min-width:0; padding:13px 15px; border:1px solid #d9b5c9; border-radius:12px; background:#fff; color:#43253a; font:inherit; font-size:16px; outline:none; }
    .name-request-panel input:focus { border-color:#ac557f; box-shadow:0 0 0 4px #e6bad044; }
    .name-request-info { display:flex; align-items:flex-start; gap:9px; padding:12px; border:1px solid #f1e0bf; border-radius:12px; color:#845c30; background:#fff8e9; font-size:.78rem; line-height:1.5; }
    .name-request-info i { margin-top:3px; }
    .name-request-close { position:absolute; right:13px; top:13px; width:34px; height:34px; border:1px solid #efd7e3; border-radius:50%; background:#fff9; color:#71304f; font-size:1.4rem; line-height:1; cursor:pointer; }
    .name-request-submit { display:flex; align-items:center; justify-content:center; gap:10px; min-height:47px; border:0; border-radius:12px; background:linear-gradient(135deg,#b5638c,#85405f); color:#fff; font:inherit; font-weight:700; box-shadow:0 6px 16px #9b4c7540; cursor:pointer; }
    .name-request-cancel { background:transparent; border:0; color:#89677b; padding:5px; min-height:36px; font:inherit; font-size:.84rem; cursor:pointer; }
    .name-request-panel button:disabled { opacity:.55; cursor:default; }
    .name-request-error { color:#a42e48; margin:0; font-size:.8rem; }
    @keyframes name-dialog-enter { from { opacity:0; transform:translateY(16px) scale(.96); } to { opacity:1; transform:translateY(0) scale(1); } }
    @media(prefers-reduced-motion:reduce) { .name-request-dialog[open] { animation:none; } }
    .locked-recipient { display:inline-flex; align-items:center; flex-wrap:wrap; gap:6px; max-width:100%; }
    .locked-recipient strong { color:#a04472; overflow-wrap:anywhere; }
    .recipient-locked-badge { display:inline-flex; align-items:center; gap:4px; border-radius:999px; padding:4px 7px; background:#fff1dd; color:#9a6939; font-size:.65rem; font-weight:750; white-space:nowrap; }
  `]
})
export class FormsWorkspaceComponent implements OnInit, OnDestroy {
  @ViewChild('stepsTrack') stepsTrack?: ElementRef<HTMLDivElement>;
  private stopWatchingProject?: () => void;

  steps: StepDefinition[] = STEP_REGISTRY;
  uniqueId = 'default_surprise';
  activeIndex = 0;
  project: SurpriseProject | null = null;
  @ViewChild('nameRequestDialog') nameRequestDialog?: ElementRef<HTMLDialogElement>;
  nameRequestError = '';

  openNameRequest(): void {
    this.nameRequestError = '';
    this.nameRequestDialog?.nativeElement.showModal();
  }

  closeNameRequest(): void {
    if (!this.nameRequestSaving) this.nameRequestDialog?.nativeElement.close();
  }

  closeNameRequestOnBackdrop(event: MouseEvent): void {
    if (event.target === this.nameRequestDialog?.nativeElement) this.closeNameRequest();
  }
  nameRequestSaving = false;
  requestedRecipientName = '';

  async submitRecipientNameRequest(): Promise<void> {
    if (!this.project || this.project.recipientNameRequest || this.nameRequestSaving) return;
    this.nameRequestSaving = true;
    this.nameRequestError = '';
    try {
      await this.rtdbService.requestRecipientName(this.uniqueId, this.requestedRecipientName);
      this.nameRequestDialog?.nativeElement.close();
      this.requestedRecipientName = '';
      this.statusMsg = 'Name change request submitted for admin approval.';
    } catch (error) {
      this.nameRequestError = error instanceof Error ? error.message : 'Could not submit name change request.';
    } finally {
      this.nameRequestSaving = false;
    }
  }
  selectedStepIds: string[] = ['step1'];
  stepAddOnRequest: StepAddOnGroup | null = null;
  stepAddOnGroups: StepAddOnGroup[] = [];
  stepAddOnEditorOpen = false;
  addOnStepIds: string[] = [];
  savingAddOn = false;
  get addOnTotal(): number { return this.addOnStepIds.length * 50; }
  stepLimit = STEP_REGISTRY.length;
  updatingSteps = false;
  formState: Record<string, any> = {};
  openCouponIndex: number | null = null;
  jsonFields: Record<string, string> = {};
  private stepDefaults: Record<string, unknown> = {};
  get fieldLabels(): Record<string, { label: string; placeholder?: string }> {
    return this.isPasscodeStep ? STEP1_FIELDS : this.isGreetingStep ? STEP2_FIELDS : this.isBalloonsStep ? STEP3_FIELDS : this.isLetterStep ? STEP7_FIELDS : this.isProposalStep ? STEP8_FIELDS : this.isCouponStep ? STEP9_FIELDS : this.isGalleryStep ? STEP10_FIELDS : this.isScratchStep ? STEP11_FIELDS : this.isPuzzleStep ? STEP12_FIELDS : {};
  }

  getFieldLabel(key: string): string {
    if (this.isCakeStep && key === 'badgeText') return 'Cake badge text';
    if (this.isCakeStep && key === 'celebrationBadgeText') return 'Celebration badge text';
    if (this.isCakeStep && key === 'songBannerText') return 'Birthday song banner text';
    if (this.isCakeStep && key === 'songUrl') return 'Birthday music';
    if (this.isBouquetStep && key === 'imageUrl') return 'Bouquet photo';
    if (this.isMomentsStep && key === 'photos') return 'Moment photos';
    return this.fieldLabels[key]?.label ?? FIELD_LABELS[key] ?? this.humanizeFieldName(key);
  }

  getFieldPlaceholder(key: string): string | null {
    return this.fieldLabels[key]?.placeholder ?? `Enter ${this.getFieldLabel(key).toLowerCase()}`;
  }

  private humanizeFieldName(key: string): string {
    return key
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .replace(/^./, character => character.toUpperCase());
  }

  get isGreetingStep(): boolean {
    return this.currentStep.id === 'step2';
  }

  get isBalloonsStep(): boolean {
    return this.currentStep.id === 'step3';
  }

  get backgroundColorKeys(): string[] {
    return ['start', 'mid', 'end'];
  }

  canResetBalloon(index: number): boolean {
    const defaults = this.stepDefaults['balloons'] as Record<string, unknown>[] | undefined;
    const current = this.formState['balloons'] as Record<string, unknown>[] | undefined;
    return !!defaults?.[index] && JSON.stringify(defaults[index]) !== JSON.stringify(current?.[index]);
  }

  objectKeys(value: unknown): string[] {
    return value && typeof value === 'object' && !Array.isArray(value) ? Object.keys(value) : [];
  }

  objectArray(key: string): Record<string, any>[] {
    const value = this.formState[key];
    return Array.isArray(value) && value.every(item => item && typeof item === 'object' && !Array.isArray(item))
      ? value
      : [];
  }

  isArrayValue(value: unknown): boolean {
    return Array.isArray(value);
  }

  nestedValueType(value: unknown): string {
    return typeof value;
  }

  isColorField(key: string): boolean {
    return /color$/i.test(key) || (this.isProposalStep && ['skyTop', 'skyMid', 'skyBottom', 'hillBack', 'hillFront'].includes(key));
  }

  itemLabel(parentKey: string, index: number): string {
    return `${this.getFieldLabel(parentKey).replace(/s$/, '')} ${index + 1}`;
  }

  stringArrayValue(key: string): string {
    return Array.isArray(this.formState[key]) ? this.formState[key].join(', ') : '';
  }

  setStringArrayValue(key: string, value: string): void {
    this.formState[key] = value.split(',').map(item => item.trim()).filter(Boolean);
  }

  canResetNestedObjectField(parentKey: string, key: string): boolean {
    const defaults = this.stepDefaults[parentKey] as Record<string, unknown> | undefined;
    const current = this.formState[parentKey] as Record<string, unknown> | undefined;
    return !!defaults && !!current && this.canResetValue(current[key], defaults[key]);
  }

  resetNestedObjectField(parentKey: string, key: string): void {
    if (!this.canResetNestedObjectField(parentKey, key)) return;
    const defaults = this.stepDefaults[parentKey] as Record<string, unknown>;
    this.formState[parentKey] = { ...this.formState[parentKey], [key]: defaults[key] };
  }

  resetBalloon(index: number): void {
    if (!this.canResetBalloon(index)) return;
    const balloons = [...this.formState['balloons']];
    balloons[index] = { ...(this.stepDefaults['balloons'] as Record<string, unknown>[])[index] };
    this.formState['balloons'] = balloons;
  }

  get isPasscodeStep(): boolean {
    return this.currentStep.id === 'step1';
  }

  get isBouquetStep(): boolean {
    return this.currentStep.id === 'step4';
  }

  get isCakeStep(): boolean {
    return this.currentStep.id === 'step5';
  }

  get isMomentsStep(): boolean {
    return this.currentStep.id === 'step6';
  }

  get isLetterStep(): boolean {
    return this.currentStep.id === 'step7';
  }

  get isProposalStep(): boolean {
    return this.currentStep.id === 'step8';
  }

  get isCouponStep(): boolean {
    return this.currentStep.id === 'step9';
  }

  get isScratchStep(): boolean { return this.currentStep.id === 'step11'; }
  get isPuzzleStep(): boolean { return this.currentStep.id === 'step12'; }

  get isGalleryStep(): boolean {
    return this.currentStep.id === 'step10';
  }

  get momentPhotos(): Array<{ url: string; caption: string; tag?: string }> {
    const photos = this.formState[this.photoDataKey];
    return Array.isArray(photos) ? photos : [];
  }

  get photoUploadInputId(): string { return this.isGalleryStep ? 'gallery-photos-upload' : 'moment-photos-upload'; }
  private get photoDataKey(): 'photos' | 'galleryPhotos' { return this.isGalleryStep ? 'galleryPhotos' : 'photos'; }
  private get photoProjectStepId(): 'step6' | 'step10' { return this.isGalleryStep ? 'step10' : 'step6'; }

  bouquetPreviewOpen = false;

  openBouquetPreview(): void { this.bouquetPreviewOpen = true; }
  closeBouquetPreview(): void { this.bouquetPreviewOpen = false; }

  mediaUploading = false;
  mediaUploadError = '';
  mediaUploadSuccess = '';
  momentsManagerOpen = false;
  momentActionBusy = false;

  isUploadField(key: string): boolean {
    return (key === 'imageUrl' || key === 'backgroundImageUrl' || key === 'videoUrl' || this.isAudioUploadField(key)) && this.fieldType(key) === 'string';
  }

  isAudioUploadField(key: string): boolean {
    return ['songUrl', 'gallerySongUrl', 'backgroundMusicUrl', 'voiceNoteUrl'].includes(key);
  }

  uploadAccept(key: string): string {
    if (key === 'imageUrl' || key === 'backgroundImageUrl') return 'image/png,image/jpeg';
    if (key === 'videoUrl') return 'video/mp4';
    if (key === 'voiceNoteUrl') return '.mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a';
    return 'audio/mpeg,audio/mp4';
  }

  uploadButtonText(key: string): string {
    if (key === 'voiceNoteUrl') return 'Upload voice note';
    if (key === 'imageUrl' && this.isPuzzleStep) return 'Upload puzzle picture';
    if (key === 'imageUrl' && this.isScratchStep) return 'Upload scratch picture';
    if (key === 'backgroundImageUrl') return 'Upload background photo';
    if (key === 'imageUrl') return 'Upload image';
    if (key === 'videoUrl') return 'Upload MP4 video';
    if (key === 'gallerySongUrl') return 'Upload gallery music';
    if (key === 'backgroundMusicUrl') return 'Upload background music';
    if (key === 'songUrl' && this.isCakeStep) return 'Upload birthday music';
    return 'Upload MP3 audio';
  }

  uploadHint(key: string): string {
    if (key === 'voiceNoteUrl') return 'Optional MP3 or M4A recording, up to 50 MB. She can play it after accepting your proposal.';
    if (key === 'imageUrl' && this.isPuzzleStep) return 'Upload a PNG or JPG photo, up to 50 MB. The image becomes a shuffled nine-piece puzzle.';
    if (key === 'imageUrl' && this.isScratchStep) return 'Upload a PNG or JPG photo, up to 50 MB. It will be hidden until the recipient scratches it.';
    if (key === 'backgroundImageUrl') return 'Optional PNG or JPG background photo, up to 50 MB.';
    if (key === 'imageUrl') return 'PNG or JPG image · Up to 50 MB';
    if (key === 'videoUrl') return 'MP4 video · Up to 50 MB';
    if (key === 'gallerySongUrl') return 'MP3 or MP4 audio · Up to 50 MB';
    return 'MP3 or MP4 audio · Up to 50 MB';
  }

  handleMusicPreviewError(event: Event, key: string): void {
    if (key === 'voiceNoteUrl') {
      this.mediaUploadError = 'The voice note could not be previewed. You can upload another recording.';
      return;
    }
    if (key !== 'gallerySongUrl' && key !== 'backgroundMusicUrl' && !(key === 'songUrl' && this.isCakeStep)) return;
    const audio = event.target as HTMLAudioElement;
    const fallbackUrl = this.stepDefaults[key];
    if (typeof fallbackUrl !== 'string' || !fallbackUrl || audio.getAttribute('src') === fallbackUrl) return;
    this.formState[key] = fallbackUrl;
  }

  async openMomentsManager(): Promise<void> {
    this.dismissFormAlert();
    if (this.isGalleryStep) {
      this.formState['galleryPhotos'] = this.ensureGalleryPhotoMinimum(this.formState['galleryPhotos']);
      this.momentsManagerOpen = true;
      await this.reconcileGalleryStoragePhotos();
      return;
    }
    this.momentsManagerOpen = true;
  }

  galleryPhotoSrc(url: string): string {
    const legacyAsset = String(url || '').trim().match(/^\/?(?:gallery|gallary)(\d+)(?:\.(png|jpe?g))?$/i);
    return legacyAsset ? `/gallary${legacyAsset[1]}.${legacyAsset[2] || 'png'}` : url;
  }

  fallbackGalleryPhoto(event: Event, index: number): void {
    if (!this.isGalleryStep) return;
    const image = event.target as HTMLImageElement;
    const defaults = this.rtdbService.getDefaultStepData(
      'step10', this.project?.name || 'My Love', this.project?.age || 21
    )['galleryPhotos'] as Array<{ url: string }>;
    const fallback = defaults[index % 3]?.url;
    if (fallback && image.src !== new URL(fallback, document.baseURI).href) image.src = fallback;
  }

  private async reconcileGalleryStoragePhotos(): Promise<void> {
    try {
      const folder = this.momentStorageFolder();
      const { data, error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).list(folder, { limit: 100, offset: 0 });
      if (error) return;
      const storedNames = new Set((data || []).map(item => item.name));
      const defaults = this.rtdbService.getDefaultStepData(
        'step10', this.project?.name || 'My Love', this.project?.age || 21
      )['galleryPhotos'] as Array<{ url: string; caption: string; tag?: string }>;
      const photos = this.ensureGalleryPhotoMinimum(this.formState['galleryPhotos']);
      const isMissingStoredPhoto = (photo: { url: string }): boolean => {
        const path = this.getSupabaseObjectPath(photo.url);
        if (!path || !path.startsWith(`${folder}/`)) return false;
        return !storedNames.has(path.slice(folder.length + 1).split('/').pop() || '');
      };
      const required = photos.slice(0, 3).map((photo, index) =>
        isMissingStoredPhoto(photo) ? { ...defaults[index] } : photo
      );
      const extras = photos.slice(3).filter(photo => !isMissingStoredPhoto(photo));
      this.formState['galleryPhotos'] = this.ensureGalleryPhotoMinimum([...required, ...extras]);

      const songFolder = `projects/${(this.project?.storageProjectId || this.uniqueId).replace(/[^a-zA-Z0-9_-]/g, '_')}/step10/gallerySongUrl`;
      const songPath = this.getSupabaseObjectPath(this.formState['gallerySongUrl']);
      if (songPath?.startsWith(`${songFolder}/`)) {
        const { data: songs, error: songError } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).list(songFolder, { limit: 100, offset: 0 });
        const songName = songPath.slice(songFolder.length + 1).split('/').pop() || '';
        if (!songError && !(songs || []).some(item => item.name === songName)) {
          this.formState['gallerySongUrl'] = '/song.mp3';
        }
      }
    } catch {
      return;
    }
  }

  closeMomentsManager(): void { this.momentsManagerOpen = false; }

  triggerMomentUpload(): void {
    document.getElementById(this.photoUploadInputId)?.click();
  }

  private momentStorageFolder(): string {
    const projectId = (this.project?.storageProjectId || this.uniqueId).replace(/[^a-zA-Z0-9_-]/g, '_');
    return `projects/${projectId}/${this.photoProjectStepId}/photos`;
  }

  private async persistMomentPhotos(): Promise<void> {
    const photos = [...this.momentPhotos];
    const stepId = this.photoProjectStepId;
    const photoKey = this.photoDataKey;
    await this.rtdbService.saveStep(this.uniqueId, stepId, { ...this.formState, [photoKey]: photos });
    this.formState[photoKey] = photos;
    if (this.project) {
      this.project.steps = {
        ...(this.project.steps || {}),
        [stepId]: { ...this.formState, [photoKey]: photos }
      };
    }
  }

  private isDefaultMomentGallery(photos: Array<{ url: string }>): boolean {
    if (!photos.length) return false;
    return photos.every(photo => /^moment\d+\.(png|jpe?g)$/i.test(photo.url));
  }

  private ensureGalleryPhotoMinimum(value: unknown): Array<{ url: string; caption: string; tag?: string }> {
    const defaults = this.rtdbService.getDefaultStepData(
      'step10', this.project?.name || 'My Love', this.project?.age || 21
    )['galleryPhotos'] as Array<{ url: string; caption: string; tag?: string }>;
    const validPhotos = (Array.isArray(value) ? value : [])
      .filter((photo): photo is Record<string, unknown> => !!photo && typeof photo === 'object')
      .map(photo => {
        const rawUrl = typeof photo['url'] === 'string' ? photo['url'].trim() : '';
        const localAsset = rawUrl.match(/^\/?(?:gallery|gallary)(\d+)(?:\.(png|jpe?g))?$/i);
        const url = localAsset ? `/gallary${localAsset[1]}.${localAsset[2] || 'png'}` : rawUrl;
        const fallback = localAsset && defaults.find(item => item.url.toLowerCase() === url.toLowerCase());
        const rawCaption = typeof photo['caption'] === 'string' ? photo['caption'] : '';
        return {
          ...photo,
          url,
          caption: fallback && (!rawCaption || rawCaption.toLowerCase() === rawUrl.toLowerCase() || rawCaption.toLowerCase() === rawUrl.replace(/\.(png|jpe?g)$/i, '').toLowerCase())
            ? fallback.caption
            : rawCaption
        } as { url: string; caption: string; tag?: string };
      })
      .filter(photo => photo.url.startsWith('/') || /^https?:\/\//i.test(photo.url));
    const requiredSlots = validPhotos.slice(0, 3);
    for (let index = requiredSlots.length; index < 3; index++) {
      if (defaults[index]) requiredSlots.push({ ...defaults[index] });
    }
    const extras = validPhotos.slice(3).filter(photo => !/^\/?(?:gallery|gallary)\d+\.(png|jpe?g)$/i.test(photo.url));
    return [...requiredSlots, ...extras];
  }

  async uploadMomentPhotos(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    if (!files.length) return;
    this.dismissFormAlert();
    const invalid = files.find(file => !['image/png', 'image/jpeg'].includes(file.type) || file.size > SUPABASE_MAX_FILE_BYTES);
    if (invalid) {
      this.mediaUploadError = invalid.size > SUPABASE_MAX_FILE_BYTES
        ? `${invalid.name} is larger than 50 MB.`
        : `${invalid.name} is not a PNG or JPG image.`;
      input.value = '';
      return;
    }

    const originalPhotos = [...this.momentPhotos];
    const startsFromDefaults = !this.isGalleryStep && this.isDefaultMomentGallery(originalPhotos);
    const currentCount = startsFromDefaults ? 0 : originalPhotos.length;
    if (currentCount + files.length > 15) {
      this.mediaUploadError = `The gallery can contain up to 15 photos. You can add ${Math.max(0, 15 - currentCount)} more.`;
      input.value = '';
      return;
    }
    if (this.isGalleryStep && currentCount + files.length < 3) {
      this.mediaUploadError = `Add at least ${3 - currentCount} more ${3 - currentCount === 1 ? 'photo' : 'photos'} to reach the 3-photo minimum.`;
      input.value = '';
      return;
    }

    this.momentActionBusy = true;
    const folder = this.momentStorageFolder();
    const addedPhotos: Array<{ url: string; caption: string; tag?: string }> = [];
    try {
      for (const file of files) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const objectName = `${crypto.randomUUID()}_${safeName}`;
        const objectPath = `${folder}/${objectName}`;
        const { error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).upload(objectPath, file, {
          cacheControl: '3600', contentType: file.type, upsert: false
        });
        if (error) throw error;
        const { data } = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(objectPath);
        addedPhotos.push({ url: data.publicUrl, caption: file.name.replace(/\.[^.]+$/, '') });
      }

      const nextPhotos = !this.isGalleryStep && startsFromDefaults
        ? addedPhotos
        : [...originalPhotos, ...addedPhotos];
      this.formState[this.photoDataKey] = nextPhotos;
      await this.persistMomentPhotos();
      const cleaned = await this.removeOlderStorageObjects(folder, this.storageFileNames(nextPhotos));
      this.mediaUploadSuccess = cleaned
        ? `${addedPhotos.length} ${addedPhotos.length === 1 ? 'photo' : 'photos'} uploaded successfully.`
        : 'Photos uploaded and saved, but old files could not be removed. Check Storage SELECT and DELETE policies.';
      this.momentsManagerOpen = true;
    } catch (error) {
      this.formState[this.photoDataKey] = originalPhotos;
      await this.removeOlderStorageObjects(folder, this.storageFileNames(originalPhotos));
      this.mediaUploadError = error instanceof Error ? error.message : 'Could not upload the selected photos.';
    } finally {
      this.momentActionBusy = false;
      input.value = '';
    }
  }

  async saveMomentPhotoEdits(): Promise<void> {
    if (this.momentActionBusy) return;
    this.momentActionBusy = true;
    this.dismissFormAlert();
    try {
      await this.persistMomentPhotos();
      this.mediaUploadSuccess = 'Photo captions saved successfully.';
    } catch (error) {
      this.mediaUploadError = error instanceof Error ? error.message : 'Could not save photo captions.';
    } finally { this.momentActionBusy = false; }
  }

  async replaceMomentPhoto(event: Event, index: number): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.dismissFormAlert();
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > SUPABASE_MAX_FILE_BYTES) {
      this.mediaUploadError = file.size > SUPABASE_MAX_FILE_BYTES ? 'Choose a photo that is 50 MB or smaller.' : 'Choose a PNG or JPG image.';
      input.value = '';
      return;
    }
    this.momentActionBusy = true;
    const previousPhotos = [...this.momentPhotos];
    const folder = this.momentStorageFolder();
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const objectName = `${crypto.randomUUID()}_${safeName}`;
      const objectPath = `${folder}/${objectName}`;
      const { error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).upload(objectPath, file, {
        cacheControl: '3600', contentType: file.type, upsert: false
      });
      if (error) throw error;
      const { data } = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(objectPath);
      const updated = [...previousPhotos];
      updated[index] = { ...updated[index], url: data.publicUrl };
      this.formState[this.photoDataKey] = updated;
      await this.persistMomentPhotos();
      const cleaned = await this.removeOlderStorageObjects(folder, this.storageFileNames(updated));
      this.mediaUploadSuccess = cleaned ? 'Photo replaced successfully.' : 'Photo replaced, but older files could not be removed. Check Storage SELECT and DELETE policies.';
    } catch (error) {
      this.formState[this.photoDataKey] = previousPhotos;
      await this.removeOlderStorageObjects(folder, this.storageFileNames(previousPhotos));
      this.mediaUploadError = error instanceof Error ? error.message : 'Could not replace this photo.';
    } finally {
      this.momentActionBusy = false;
      input.value = '';
    }
  }

  async deleteMomentPhoto(index: number): Promise<void> {
    if (this.momentActionBusy) return;
    this.dismissFormAlert();
    if (this.isGalleryStep && index < 3) {
      this.mediaUploadError = 'The first 3 gallery photos are required. Replace a photo if you want to change it.';
      return;
    }
    this.momentActionBusy = true;
    const previousPhotos = [...this.momentPhotos];
    const updated = previousPhotos.filter((_, photoIndex) => photoIndex !== index);
    if (this.isGalleryStep && updated.length < 3) {
      this.momentActionBusy = false;
      this.mediaUploadError = 'The final gallery needs at least 3 photos. Add a replacement before deleting this one.';
      return;
    }
    try {
      this.formState[this.photoDataKey] = updated;
      await this.persistMomentPhotos();
      const cleaned = await this.removeOlderStorageObjects(this.momentStorageFolder(), this.storageFileNames(updated));
      this.mediaUploadSuccess = cleaned ? 'Photo deleted successfully.' : 'Photo removed from the gallery, but its stored file could not be deleted.';
    } catch (error) {
      this.formState[this.photoDataKey] = previousPhotos;
      this.mediaUploadError = error instanceof Error ? error.message : 'Could not delete this photo.';
    } finally { this.momentActionBusy = false; }
  }

  private getSupabaseObjectPath(publicUrl: unknown): string | null {
    if (typeof publicUrl !== 'string') return null;
    try {
      const url = new URL(publicUrl);
      const prefix = `/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/`;
      if (url.origin !== new URL(SUPABASE_URL).origin || !url.pathname.startsWith(prefix)) return null;
      return decodeURIComponent(url.pathname.slice(prefix.length));
    } catch {
      return null;
    }
  }

  private storageFileNames(photos: unknown): string[] {
    if (!Array.isArray(photos)) return [];
    return photos
      .map(photo => this.getSupabaseObjectPath((photo as { url?: unknown })?.url)?.split('/').pop())
      .filter((name): name is string => !!name);
  }

  private async removeOlderStorageObjects(folder: string, keepFileNames: string | string[]): Promise<boolean> {
    const bucket = supabase.storage.from(SUPABASE_STORAGE_BUCKET);
    const keep = new Set(Array.isArray(keepFileNames) ? keepFileNames : [keepFileNames]);
    try {
      for (let attempt = 0; attempt < 100; attempt++) {
        const { data, error } = await bucket.list(folder, { limit: 100, offset: 0 });
        if (error) return false;
        const oldPaths = (data || [])
          .filter(item => !!item.id && !keep.has(item.name))
          .map(item => `${folder}/${item.name}`);
        if (!oldPaths.length) return true;
        for (let start = 0; start < oldPaths.length; start += 100) {
          const { error: removeError } = await bucket.remove(oldPaths.slice(start, start + 100));
          if (removeError) return false;
        }
      }
    } catch {
      return false;
    }
    return false;
  }

  async uploadProjectMedia(event: Event, key: string): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || this.mediaUploading || this.saving) return;
    this.dismissFormAlert();
    const isAudio = this.isAudioUploadField(key);
    let contentType = file.type;
    if (key === 'voiceNoteUrl') {
      if (contentType === 'audio/x-m4a' || (!contentType && /\.m4a$/i.test(file.name))) contentType = 'audio/mp4';
      if (!contentType && /\.mp3$/i.test(file.name)) contentType = 'audio/mpeg';
    }
    const expectedTypes = key === 'imageUrl' || key === 'backgroundImageUrl'
      ? ['image/png', 'image/jpeg']
      : key === 'videoUrl'
        ? ['video/mp4']
        : isAudio
          ? ['audio/mpeg', 'audio/mp4']
          : SUPABASE_ALLOWED_FILE_TYPES as readonly string[];
    if (!expectedTypes.includes(contentType)) {
      this.mediaUploadError = isAudio
        ? (key === 'voiceNoteUrl' ? 'Choose an MP3 or M4A voice recording.' : 'Choose an MP3 or MP4 audio file.')
        : key === 'imageUrl' || key === 'backgroundImageUrl'
          ? 'Choose a PNG or JPG image.'
          : key === 'videoUrl'
            ? 'Choose an MP4 video.'
            : 'Choose a PNG/JPG image, MP3 audio, or MP4 video file.';
      input.value = '';
      return;
    }
    if (file.size > SUPABASE_MAX_FILE_BYTES) {
      this.mediaUploadError = 'Choose a file that is 50 MB or smaller.';
      input.value = '';
      return;
    }
    this.mediaUploading = true;
    const projectId = this.uniqueId;
    const stepId = this.currentStep.id;
    const uploadForm = this.formState;
    try {
      const safeProjectId = (this.project?.storageProjectId || projectId).replace(/[^a-zA-Z0-9_-]/g, '_');
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const objectFolder = `projects/${safeProjectId}/${stepId}/${key}`;
      const objectName = `${crypto.randomUUID()}_${safeName}`;
      const objectPath = `${objectFolder}/${objectName}`;
      const { error } = await supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .upload(objectPath, file, {
          cacheControl: '3600',
          contentType,
          upsert: false
        });
      if (error) throw error;

      const { data } = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(objectPath);
      const payload = { ...uploadForm, [key]: data.publicUrl };
      try {
        await this.rtdbService.saveStep(projectId, stepId, payload);
      } catch (error) {
        await supabase.storage.from(SUPABASE_STORAGE_BUCKET).remove([objectPath]).catch(() => undefined);
        throw error;
      }
      uploadForm[key] = data.publicUrl;
      if (this.uniqueId === projectId && this.currentStep.id === stepId) {
        this.formState[key] = data.publicUrl;
      }
      if (this.uniqueId === projectId && this.project) {
        this.project.steps = {
          ...(this.project.steps || {}),
          [stepId]: payload
        };
      }
      const oldObjectsRemoved = await this.removeOlderStorageObjects(objectFolder, objectName);
      this.mediaUploadSuccess = key === 'imageUrl' && stepId === 'step4'
        ? oldObjectsRemoved
          ? 'Bouquet image uploaded successfully.'
          : 'Image uploaded successfully and saved, but older copies could not be removed. Check the bucket SELECT and DELETE policies.'
        : oldObjectsRemoved
          ? `${this.uploadButtonText(key).replace(/^Upload /, '')} uploaded successfully and saved.`
          : 'File uploaded successfully and saved, but older copies could not be removed. Check the bucket SELECT and DELETE policies.';
      this.statusMsg = '';
    } catch (error) {
      this.mediaUploadSuccess = '';
      this.mediaUploadError = error instanceof Error
        ? error.message
        : 'The file could not be uploaded. Check the Supabase Storage policies.';
    } finally {
      this.mediaUploading = false;
      input.value = '';
    }
  }

  get fieldKeys(): string[] {
    if (this.isPasscodeStep) {
      return Object.keys(STEP1_FIELDS).filter(key => Object.hasOwn(this.formState, key));
    }
    if (this.isGreetingStep) {
      return Object.keys(STEP2_FIELDS).filter(key => Object.hasOwn(this.formState, key));
    }
    if (this.isBalloonsStep) {
      return Object.keys(STEP3_FIELDS).filter(key => Object.hasOwn(this.formState, key));
    }
    if (this.isLetterStep) {
      return Object.keys(STEP7_FIELDS).filter(key => Object.hasOwn(this.formState, key));
    }
    if (this.isProposalStep) {
      return Object.keys(STEP8_FIELDS).filter(key => Object.hasOwn(this.formState, key));
    }
    if (this.isCouponStep) {
      return Object.keys(STEP9_FIELDS).filter(key => Object.hasOwn(this.formState, key));
    }
    if (this.isGalleryStep) {
      return Object.keys(STEP10_FIELDS).filter(key => Object.hasOwn(this.formState, key));
    }
    if (this.isScratchStep) return Object.keys(STEP11_FIELDS).filter(key => Object.hasOwn(this.formState, key));
    if (this.isPuzzleStep) return Object.keys(STEP12_FIELDS).filter(key => Object.hasOwn(this.formState, key));
    return Object.keys(this.formState).filter(key => key !== 'enabled' && key !== 'updatedAt' && key !== 'imageAlt');
  }

  canResetField(key: string): boolean {
    return Object.hasOwn(this.stepDefaults, key) &&
      JSON.stringify(this.formState[key]) !== JSON.stringify(this.stepDefaults[key]);
  }

  canResetValue(value: unknown, defaults: unknown): boolean {
    return JSON.stringify(value) !== JSON.stringify(defaults);
  }

  resetNestedField(parentKey: string, index: number, key: string): void {
    const defaultItems = this.stepDefaults[parentKey] as Record<string, unknown>[] | undefined;
    const currentItems = this.formState[parentKey] as Record<string, unknown>[] | undefined;
    if (!defaultItems?.[index] || !currentItems?.[index]) return;
    const items = [...currentItems];
    items[index] = { ...items[index], [key]: defaultItems[index][key] };
    this.formState[parentKey] = items;
  }

  canResetNestedField(parentKey: string, index: number, key: string): boolean {
    const defaultItems = this.stepDefaults[parentKey] as Record<string, unknown>[] | undefined;
    const currentItems = this.formState[parentKey] as Record<string, unknown>[] | undefined;
    return !!defaultItems?.[index] && !!currentItems?.[index] &&
      this.canResetValue(currentItems[index][key], defaultItems[index][key]);
  }

  resetField(key: string): void {
    if (!this.canResetField(key)) return;
    const value = this.stepDefaults[key];
    this.formState[key] = value && typeof value === 'object'
      ? JSON.parse(JSON.stringify(value))
      : value;
    if (key === 'defaultMode') this.formState[key] = this.stepDefaults[key] ?? 'pin';
  }
  fieldType(key: string): string { return typeof this.formState[key]; }
  saving = false;
  statusMsg = '';

  get formAlertMessage(): string {
    return this.mediaUploadError || this.mediaUploadSuccess || this.statusMsg;
  }

  get formAlertIsError(): boolean {
    return !!this.mediaUploadError || /error|failed|could not|unable|invalid|denied|not found|not allowed|missing/i.test(this.formAlertMessage);
  }

  dismissFormAlert(): void {
    this.statusMsg = '';
    this.mediaUploadError = '';
    this.mediaUploadSuccess = '';
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private rtdbService: SurpriseRtdbService,
    private formsAccess: FormsAccessService
  ) {}

  get currentStep(): StepDefinition {
    return this.steps[this.activeIndex];
  }

  scrollSteps(delta: number): void {
    this.stepsTrack?.nativeElement.scrollBy({ left: delta, behavior: 'smooth' });
  }

  async ngOnInit(): Promise<void> {
    this.route.paramMap.subscribe(async (params) => {
      this.uniqueId = params.get('uniqueId') || 'default_surprise';
      this.stopWatchingProject?.();
      this.project = await this.rtdbService.getProject(this.uniqueId);
      if (!this.project) {
        this.formsAccess.clear();
        await this.router.navigateByUrl('/start-surprise', { replaceUrl: true });
        return;
      }
      this.steps = STEP_REGISTRY;
      this.selectedStepIds = this.project?.selectedStepIds?.length
        ? [...this.project.selectedStepIds]
        : STEP_REGISTRY.filter(step => (!['step11', 'step12'].includes(step.id) || !!this.project?.steps?.[step.id]) && this.project?.steps?.[step.id]?.['enabled'] !== false).map(step => step.id);
      if (!this.selectedStepIds.includes('step1')) this.selectedStepIds.unshift('step1');
      this.stepLimit = this.project ? await this.rtdbService.getProjectStepLimit(this.project) : STEP_REGISTRY.length;
      this.stepAddOnGroups = await this.rtdbService.getStepAddOnGroups(this.uniqueId);
      this.stepAddOnRequest = this.stepAddOnGroups.find(group => group.status === 'pending') || null;
      this.stopWatchingProject = this.rtdbService.watchProject(this.project.storageProjectId || this.uniqueId, async updatedProject => {
        if (!updatedProject) return;
        if (updatedProject.uniqueId !== this.uniqueId) {
          const oldId = this.uniqueId;
          this.stopWatchingProject?.();
          if (this.formsAccess.allows(oldId)) this.formsAccess.grant(updatedProject.uniqueId);
          await this.router.navigate(['/forms', updatedProject.uniqueId], { replaceUrl: true });
          return;
        }
        const previouslySelected = new Set(this.selectedStepIds);
        const pendingRequest = this.stepAddOnRequest;
        this.project = updatedProject;
        this.selectedStepIds = updatedProject.selectedStepIds?.length
          ? [...updatedProject.selectedStepIds]
          : this.selectedStepIds;
        if (!this.selectedStepIds.includes('step1')) this.selectedStepIds.unshift('step1');
        this.stepLimit = await this.rtdbService.getProjectStepLimit(updatedProject);
        this.stepAddOnGroups = await this.rtdbService.getStepAddOnGroups(this.uniqueId);
        this.stepAddOnRequest = this.stepAddOnGroups.find(group => group.status === 'pending') || null;
        const unlocked = pendingRequest?.stepIds.find(id => !previouslySelected.has(id) && this.selectedStepIds.includes(id));
        if (unlocked && pendingRequest) {
          this.dismissFormAlert();
          this.statusMsg = `Payment received. Your ${pendingRequest.stepIds.length}-step add-on is now unlocked.`;
        }
      });
      this.activeIndex = 0;
      this.hydrateActiveStep();
    });
  }

  ngOnDestroy(): void { this.stopWatchingProject?.(); }

  selectStep(index: number): void {
    if (this.saving) return;
    this.dismissFormAlert();
    this.activeIndex = index;
    this.hydrateActiveStep();
  }

  isSelected(stepId: string): boolean { return this.selectedStepIds.includes(stepId); }

  isCompactPasscodeField(key: string): boolean {
    return ['buttonText', 'defaultMode', 'correctPin', 'pinTabLabel', 'correctPasscode', 'secretCodeTabLabel'].includes(key);
  }

  isCompactGreetingField(key: string): boolean {
    return ['displayFirstName', 'displaySecondLine', 'yesButtonText', 'noButtonText'].includes(key);
  }

  isCompactBouquetField(key: string): boolean {
    return ['title', 'subtitle', 'tagText', 'nextButtonText'].includes(key);
  }

  isCompactCakeField(key: string): boolean {
    return ['title', 'subtitle', 'celebrationTitle', 'celebrationSubtext'].includes(key);
  }

  isCompactMomentsField(key: string): boolean {
    return ['title', 'subtitle', 'finalTag', 'nextButtonText'].includes(key);
  }

  isCompactLetterField(key: string): boolean {
    return ['typingSpeedMs', 'nextButtonText'].includes(key);
  }

  isCompactProposalField(key: string): boolean {
    return ['heading', 'boyName', 'girlName', 'tapPrompt', 'tapHint', 'listenButtonText', 'proposalTitle', 'acceptedTitle', 'acceptButtonText', 'nextButtonText'].includes(key);
  }

  isCompactCouponField(key: string): boolean {
    return ['badgeText', 'nextButtonText'].includes(key);
  }

  isCompactGalleryField(key: string): boolean {
    return ['senderName', 'memoriesTitle', 'badgeText', 'galleryButtonText', 'closeGalleryButtonText', 'signaturePrefix'].includes(key);
  }

  toggleCouponAccordion(index: number): void {
    this.openCouponIndex = this.openCouponIndex === index ? null : index;
  }

  stepAddOnNames(stepIds: string[]): string {
    return stepIds.map(id => {
      const step = this.steps.find(item => item.id === id);
      return step ? `${step.label}: ${step.title}` : 'Extra surprise step';
    }).join(', ');
  }

  openStepAddOnEditor(): void {
    this.addOnStepIds = this.stepAddOnRequest ? [...this.stepAddOnRequest.stepIds] : [];
    this.stepAddOnEditorOpen = true;
  }

  cancelStepAddOnEdit(): void {
    this.stepAddOnEditorOpen = false;
    this.addOnStepIds = this.stepAddOnRequest ? [...this.stepAddOnRequest.stepIds] : [];
  }

  toggleAddOnStep(stepId: string, checked: boolean): void {
    if (this.isSelected(stepId)) return;
    this.addOnStepIds = checked
      ? [...new Set([...this.addOnStepIds, stepId])]
      : this.addOnStepIds.filter(id => id !== stepId);
  }

  async saveStepAddOnRequest(): Promise<void> {
    if (this.savingAddOn || (!this.stepAddOnRequest && !this.addOnStepIds.length)) return;
    this.dismissFormAlert();
    this.savingAddOn = true;
    try {
      const request = await this.rtdbService.saveStepAddOnRequest(this.uniqueId, this.addOnStepIds, this.stepAddOnRequest?.id);
      this.stepAddOnGroups = await this.rtdbService.getStepAddOnGroups(this.uniqueId);
      this.stepAddOnRequest = this.stepAddOnGroups.find(group => group.status === 'pending') || null;
      this.stepAddOnEditorOpen = false;
      this.statusMsg = request
        ? `Your ${request.stepIds.length}-step request is saved. Total add-on amount: ₹${request.amount}. The admin will unlock these steps after confirming payment.`
        : 'The pending extra-step request was removed.';
    } catch (error) {
      this.statusMsg = error instanceof Error ? error.message : 'Could not save the extra-step request.';
    } finally { this.savingAddOn = false; }
  }

  async activateOrAddStep(step: StepDefinition, index: number): Promise<void> {
    this.dismissFormAlert();
    if (!this.isSelected(step.id)) {
      if (this.updatingSteps || this.selectedStepIds.length >= this.stepLimit) return;
      this.updatingSteps = true;
      const next = [...this.selectedStepIds, step.id];
      try {
        await this.rtdbService.saveProjectSteps(this.uniqueId, next);
        this.selectedStepIds = next;
        if (this.project) {
          this.project.selectedStepIds = next;
          this.project.steps[step.id] = { ...this.project.steps[step.id], enabled: true };
        }
      } catch (error) { this.statusMsg = error instanceof Error ? error.message : 'Could not add this step.'; }
      finally { this.updatingSteps = false; }
    }
    this.activeIndex = index;
    this.statusMsg = '';
    this.hydrateActiveStep();
  }

  async removeStep(stepId: string, event: Event): Promise<void> {
    event.stopPropagation();
    if (stepId === 'step1' || this.updatingSteps || this.selectedStepIds.length <= 1) return;
    this.dismissFormAlert();
    this.updatingSteps = true;
    const next = this.selectedStepIds.filter(id => id !== stepId);
    try {
      await this.rtdbService.saveProjectSteps(this.uniqueId, next);
      this.selectedStepIds = next;
      if (this.project) {
        this.project.selectedStepIds = next;
        this.project.steps[stepId] = { ...this.project.steps[stepId], enabled: false };
      }
      if (this.steps[this.activeIndex]?.id === stepId) {
        this.activeIndex = this.steps.findIndex(step => step.id === next[0]);
        this.hydrateActiveStep();
      }
      this.statusMsg = `${this.steps.find(step => step.id === stepId)?.label || 'Step'} removed from your surprise.`;
    } catch (error) { this.statusMsg = error instanceof Error ? error.message : 'Could not remove this step.'; }
    finally { this.updatingSteps = false; }
  }

  private hydrateActiveStep(): void {
    const stepId = this.currentStep.id;
    this.openCouponIndex = null;
    const defaults = this.rtdbService.getDefaultStepData(
      stepId,
      this.project?.name || 'My Love',
      this.project?.age || 21
    );
    const saved = this.project?.steps?.[stepId] || {};
    this.stepDefaults = defaults;
    this.formState = { ...defaults, ...saved };
    if (this.isPasscodeStep) {
      this.formState['correctPin'] = saved['correctPin'] ?? saved['birthdayPin'] ?? defaults['correctPin'];
      const savedMusic = saved['backgroundMusicUrl'];
      this.formState['backgroundMusicUrl'] = typeof savedMusic === 'string' && savedMusic.trim()
        ? savedMusic.trim()
        : defaults['backgroundMusicUrl'];
    }
    if (this.isGalleryStep) {
      this.formState['galleryPhotos'] = this.ensureGalleryPhotoMinimum(this.formState['galleryPhotos']);
      // Older projects may have an empty saved value, which overrides the default
      // while merging saved fields. Keep the bundled track available in that case.
      this.formState['gallerySongUrl'] =
        typeof this.formState['gallerySongUrl'] === 'string' && this.formState['gallerySongUrl'].trim()
          ? this.formState['gallerySongUrl']
          : '/song.mp3';
    }
    if (this.isCakeStep && (typeof this.formState['songUrl'] !== 'string' || !this.formState['songUrl'].trim())) {
      this.formState['songUrl'] = '/hbd.mp3';
    }
    this.jsonFields = {};
    for (const key of this.fieldKeys) if (this.fieldType(key) === 'object') this.jsonFields[key] = JSON.stringify(this.formState[key], null, 2);
  }

  async saveCurrentStep(): Promise<void> {
    if (this.saving || this.mediaUploading) return;
    this.dismissFormAlert();
    this.saving = true;
    try {
      const stepId = this.currentStep.id;
      for (const key of Object.keys(this.jsonFields)) {
        if ((this.isBalloonsStep && (key === 'balloons' || key === 'background')) || (this.isMomentsStep && key === 'photos') || (this.isProposalStep && key === 'sceneVibe') || (this.isCouponStep && key === 'coupons') || (this.isGalleryStep && key === 'galleryPhotos')) continue;
        const value = JSON.parse(this.jsonFields[key]);
        if (value === null || typeof value !== 'object' || Array.isArray(value) !== Array.isArray(this.formState[key])) throw new Error(`Invalid ${key}`);
        this.formState[key] = value;
      }
      await this.rtdbService.saveStep(this.uniqueId, stepId, { ...this.formState });
      if (this.project) {
        this.project.steps = {
          ...(this.project.steps || {}),
          [stepId]: { ...this.formState }
        };
      }
      this.statusMsg = `Saved ${this.currentStep.label} to Realtime Database`;
    } catch (error) {
      this.statusMsg = error instanceof Error ? error.message : "Save failed";
    } finally {
      this.saving = false;
    }
  }

  previewCurrentStep(): void {
    void this.router.navigate(['/launch', this.uniqueId], {
      queryParams: { step: this.currentStep.id }
    });
  }
}
