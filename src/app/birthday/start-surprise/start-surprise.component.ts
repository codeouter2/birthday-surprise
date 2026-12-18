import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EnrollmentLead, PlanConfig, STEP_REGISTRY, SurpriseRtdbService, getPlanStepLimit } from '../services/birthday-project.service';
import { AdminAuthService } from '../services/admin-auth.service';
import { FormsAccessService } from '../forms/forms.guard';

@Component({
  selector: 'app-start-surprise',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="start-wrap">
      <div class="party-scene" aria-hidden="true">
        <div class="light-string"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="balloon balloon-pink"></div><div class="balloon balloon-gold"></div><div class="balloon balloon-violet"></div>
        <div class="cake-stand"><div class="cake-candles">✦ ✦ ✦</div><div class="cake-top"></div><div class="cake-body"></div><div class="cake-plate"></div></div>
        <div class="gift gift-one"><i></i></div><div class="gift gift-two"><i></i></div>
        <span class="confetti confetti-one">✦</span><span class="confetti confetti-two">◆</span><span class="confetti confetti-three">✧</span>
      </div>
      <form class="start-card" [class.admin-mode]="isAdminMode" (ngSubmit)="onStart()">
        <span class="tag">✨ BIRTHDAY SURPRISE STUDIO</span>
        <h1>{{ isAdminMode ? 'Create a surprise' : existingProject ? 'Welcome back' : enrollment ? 'Choose your surprise steps' : 'Start your surprise' }}</h1>
        <p class="sub">{{ isAdminMode ? 'Create a project from your admin dashboard.' : existingProject ? 'Your surprise is ready to edit.' : enrollment ? 'Step 1 is included. Select the scenes you want, within your plan limit.' : 'Enter the email used for your plan request. We will unlock setup after payment is approved.' }}</p>

        <ng-container *ngIf="isAdminMode">
          <div class="admin-plan-panel">
            <span class="section-kicker">01 · CHOOSE A PLAN</span>
            <div class="field plan-select"><label for="adminPlan">Plan for this surprise</label><select id="adminPlan" name="adminPlan" [(ngModel)]="adminPlanId" (ngModelChange)="onAdminPlanChange()"><option *ngFor="let plan of adminPlans" [value]="plan.id">{{ plan.name }} · ₹{{ plan.price }} · {{ plan.duration }}</option></select><span class="select-chevron" aria-hidden="true">⌄</span></div>
            <div class="plan-summary" *ngIf="activeAdminPlan"><span class="plan-summary-icon"><i class="fa-solid fa-gem" aria-hidden="true"></i></span><div><strong>{{ activeAdminPlan.name }}</strong><p>{{ activeAdminPlan.description }}</p><span class="limit-chip">{{ isPremiumPlan ? selectionLimit + ' selectable steps + vault' : 'All ' + stepLimit + ' steps' }}</span><span class="limit-chip">{{ activeAdminPlan.duration }}</span></div></div>
          </div>
          <div class="admin-steps-heading"><div><span class="section-kicker">02 · BUILD THE EXPERIENCE</span><h2>Choose surprise steps</h2><p>{{ isPremiumPlan ? 'Step 1 is included. Choose up to ' + selectionLimit + ' additional steps.' : 'All ' + stepLimit + ' steps are included.' }}</p></div><span class="selection-count">{{ selectionCount }}<small>/ {{ selectionLimit }}</small></span></div>
          <div class="step-picker"><label class="step-option" *ngFor="let step of availableSteps"><input type="checkbox" [checked]="selectedStepIds.includes(step.id)" [disabled]="step.id === 'step1' || (!selectedStepIds.includes(step.id) && selectedStepIds.length >= stepLimit)" (change)="toggleStep(step.id, $any($event.target).checked)"/><span class="step-icon">{{ step.icon }}</span><span class="step-copy"><strong>{{ step.label }}</strong><small>{{ step.title }}{{ step.id === 'step1' ? ' · included' : '' }}</small></span><span class="step-check" aria-hidden="true">✓</span></label></div>
          <div class="admin-contact-fields">
            <div class="field"><label for="adminContactName">Customer name</label><input id="adminContactName" name="adminContactName" type="text" required [(ngModel)]="contactName" placeholder="Name of the person who ordered" /></div>
            <div class="field"><label for="adminContactPhone">Phone number</label><input id="adminContactPhone" name="adminContactPhone" type="tel" required minlength="7" maxlength="20" pattern="[0-9+() -]{7,20}" [(ngModel)]="contactPhone" placeholder="Customer phone number" /></div>
          </div>
          <div class="field"><label for="adminContactEmail">Customer email</label><input id="adminContactEmail" name="adminContactEmail" type="email" required [(ngModel)]="contactEmail" placeholder="Customer email for plan access" /></div>
          <fieldset class="field payment-field">
            <legend>Payment status</legend>
            <div class="payment-options">
              <label class="payment-option pending" [class.selected]="!manualPaymentDone">
                <input type="radio" name="manualPaymentStatus" [value]="false" [(ngModel)]="manualPaymentDone" />
                <span class="payment-status-icon" aria-hidden="true"><i class="fa-solid fa-clock"></i></span>
                <span class="payment-status-label">Awaiting payment</span>
                <span class="payment-status-check" aria-hidden="true"></span>
              </label>
              <label class="payment-option received" [class.selected]="manualPaymentDone">
                <input type="radio" name="manualPaymentStatus" [value]="true" [(ngModel)]="manualPaymentDone" />
                <span class="payment-status-icon" aria-hidden="true"><i class="fa-solid fa-circle-check"></i></span>
                <span class="payment-status-label">Payment received</span>
                <span class="payment-status-check" aria-hidden="true"></span>
              </label>
            </div>
          </fieldset>
          <div class="field"><label for="adminRecipientName">Who is this surprise for?</label><input id="adminRecipientName" name="adminRecipientName" type="text" required [(ngModel)]="name" placeholder="Enter their name" /></div>
          <p class="admin-note"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> The selected plan and steps are saved with this project.</p>
        </ng-container>

        <ng-container *ngIf="!enrollment && !isAdminMode && !adminChecked">
          <div class="field"><label for="email">Enrollment email</label><input id="email" name="email" type="email" required [(ngModel)]="email" placeholder="you@example.com" /></div>
          <button type="button" class="primary-btn" [disabled]="checking" (click)="checkEnrollment()">{{ checking ? 'Checking…' : 'Check plan access' }}</button>
        </ng-container>
        <ng-container *ngIf="enrollment && existingProject">
          <div class="plan-badge">{{ activePlan?.name }} - {{ enrollment.price }} -{{ activePlan?.duration }} <span>Existing surprise found: {{ existingProject.name }}</span></div>
          <button type="button" class="primary-btn" (click)="continueExisting()">Continue editing your surprise;</button>
          <button type="button" class="change-email" (click)="useAnotherEmail()">Use another email</button>
        </ng-container>

        <ng-container *ngIf="enrollment && !existingProject">
          <div class="plan-badge">{{ activePlan?.name }} · ₹{{ enrollment.price }} · {{ activePlan?.duration }} <span>{{ isPremiumPlan ? selectionLimit + ' selectable steps + vault' : 'All ' + stepLimit + ' steps' }}</span></div>
          <div class="step-picker"><label class="step-option" *ngFor="let step of availableSteps"><input type="checkbox" [checked]="selectedStepIds.includes(step.id)" [disabled]="step.id === 'step1' || (!selectedStepIds.includes(step.id) && selectedStepIds.length >= stepLimit)" (change)="toggleStep(step.id, $any($event.target).checked)"/><span>{{ step.icon }} {{ step.label }}</span><small>{{ step.title }}{{ step.id === 'step1' ? ' · included' : '' }}</small></label></div>
          <p class="step-count">{{ selectionCount }} of {{ selectionLimit }} {{ isPremiumPlan ? 'additional steps' : 'steps' }} selected</p>

        <div class="field">
          <label for="recipientName">Who is this surprise for?</label>
          <input
            id="recipientName"
            name="name"
            type="text"
            required
            [(ngModel)]="name"
            placeholder="Enter their name" />
          
        </div>

        </ng-container>

        <p class="err" *ngIf="errorMsg">{{ errorMsg }}</p>
        <a *ngIf="noPlanFound" class="plans-link" href="/#plans">View plans and enroll <span aria-hidden="true">→</span></a>

        <button *ngIf="isAdminMode || (enrollment && !existingProject)" type="submit" class="primary-btn" [disabled]="saving || (isAdminMode && !adminChecked)">
          {{ saving ? 'Saving & Generating ID...' : 'Create Surprise & Configure Steps →' }}
        </button>
      </form>
    </div>
  `,
  styles: [`
    .start-wrap {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      min-height: 100vh;
      min-height:100svh;
      display: grid;
      place-items: center;
      padding: 20px;
      background: radial-gradient(ellipse at 15% 19%,#fff0f8 0,transparent 35%),radial-gradient(ellipse at 86% 15%,#eedbff 0,transparent 34%),radial-gradient(ellipse at 50% 100%,#ffb8dc 0,transparent 43%),linear-gradient(135deg,#f5c3e3 0%,#fbe1f3 45%,#e4d4ff 100%);
    }
    .start-wrap,.start-wrap * { box-sizing:border-box; }
    .start-wrap::before,.start-wrap::after { position:absolute; z-index:-1; content:""; width:260px; height:260px; border:1px solid #ffffffa6; border-radius:50%; pointer-events:none; animation:ambient-drift 12s ease-in-out infinite; }
    .start-wrap::before { top:-112px; right:9%; box-shadow:0 0 0 28px #ffffff1c,0 0 0 58px #ffffff12; }
    .start-wrap::after { bottom:-145px; left:7%; width:320px; height:320px; animation-delay:-6s; box-shadow:0 0 0 30px #ffffff1c; }
    .start-card {
      position:relative;
      z-index:1;
      width: 100%;
      max-width: 570px;
      background:linear-gradient(145deg,#ffffffed,#fffaffdf);
      border:1px solid #ffffffd9;
      border-radius:32px;
      padding:38px 50px;
      box-shadow:0 34px 90px #6f2c781f,0 8px 24px #67277412,inset 0 1px 0 #fff;
      backdrop-filter:blur(18px);
      text-align: center;
      animation: card-arrive .65s cubic-bezier(.2,.75,.25,1) both;
      transition: box-shadow .25s ease,transform .25s ease;
    }
    .start-card:not(.admin-mode):hover { transform:translateY(-2px); box-shadow:0 32px 82px rgba(114,43,79,.16),0 7px 20px rgba(114,43,79,.07); }
    .start-card.admin-mode { max-width:680px; padding:34px; text-align:left; border:1px solid #ffffffc9; border-radius:26px; background:linear-gradient(150deg,#fff 0%,#fffafd 100%); box-shadow:0 26px 70px #572c481c,0 4px 12px #572c480b; }
    .party-scene { position:absolute; inset:0; overflow:hidden; pointer-events:none; }
    .light-string { position:absolute; top:0; left:0; display:flex; gap:31px; width:280px; height:75px; padding:10px 17px 0; border-top:2px solid #99578a77; border-radius:0 0 50% 8%; transform:rotate(5deg); }
    .light-string i { width:13px; height:17px; margin-top:9px; border-radius:50% 50% 45% 45%; background:#fffdf3; box-shadow:0 0 13px 5px #fff3bc,0 0 27px 9px #fff7d555; animation:twinkle 2.8s ease-in-out infinite alternate; }
    .light-string i:nth-child(even) { margin-top:24px; animation-delay:-1.3s; }
    .balloon { position:absolute; top:20%; right:8%; width:76px; height:94px; border-radius:52% 48% 50% 50%; background:radial-gradient(ellipse at 30% 24%,#ffffffd9 0 5%,transparent 17%),linear-gradient(135deg,#ff4a9c,#d50078 65%,#a6007f); box-shadow:inset -9px -8px 18px #76136e45,0 14px 30px #9b24752a; animation:balloon-float 4s ease-in-out infinite; }
    .balloon::after { position:absolute; bottom:-39px; left:50%; width:1px; height:40px; content:""; background:#ac6caa9e; }
    .balloon-gold { top:26%; right:3%; width:63px; height:79px; background:radial-gradient(ellipse at 30% 24%,#fff9d4 0 6%,transparent 18%),linear-gradient(135deg,#ffd977,#e99200 70%,#c46a00); animation-delay:-1.3s; }
    .balloon-violet { top:34%; right:11%; width:67px; height:82px; background:radial-gradient(ellipse at 30% 24%,#fff 0 5%,transparent 17%),linear-gradient(135deg,#c885ff,#8c26d9 72%,#6515b8); animation-delay:-2.5s; }
    .cake-stand { position:absolute; bottom:17%; left:3%; width:150px; height:165px; filter:drop-shadow(0 14px 12px #8b327720); }
    .cake-body { position:absolute; bottom:31px; left:17px; width:116px; height:77px; border-radius:14px 14px 25px 25px; background:radial-gradient(circle at 17px 35px,#ef56bd 0 2px,transparent 3px),radial-gradient(circle at 54px 54px,#a44be0 0 2px,transparent 3px),radial-gradient(circle at 91px 32px,#fa7bbd 0 2px,transparent 3px),linear-gradient(90deg,#fff8ef,#ffd5ef 48%,#fff1f8); border-top:8px solid #f483cd; }
    .cake-top { position:absolute; bottom:100px; left:19px; width:112px; height:23px; border-radius:50%; background:linear-gradient(#fff9ff,#ffc3e8); box-shadow:inset 0 -5px #f68bce; }
    .cake-top::after { position:absolute; right:0; bottom:-13px; left:8px; height:16px; content:""; border-radius:50%; background:radial-gradient(ellipse at 12% 0,#f08aca 0 8px,transparent 9px),radial-gradient(ellipse at 48% 0,#f08aca 0 8px,transparent 9px),radial-gradient(ellipse at 82% 0,#f08aca 0 8px,transparent 9px); }
    .cake-candles { position:absolute; z-index:1; bottom:123px; left:40px; color:#ffb127; font-size:1rem; letter-spacing:3px; text-shadow:0 -4px 9px #fff7ab; }
    .cake-plate { position:absolute; bottom:22px; left:0; width:150px; height:15px; border-radius:50%; background:linear-gradient(#fff,#ddb8f7); box-shadow:0 4px 0 #c896e4; }
    .cake-plate::after { position:absolute; top:12px; left:57px; width:38px; height:25px; content:""; background:linear-gradient(90deg,#ead6f4,#fff,#d5b3ee); clip-path:polygon(0 0,100% 0,75% 100%,25% 100%); }
    .gift { position:absolute; right:4%; bottom:10%; width:91px; height:75px; border:2px solid #e349a8; border-radius:5px; background:linear-gradient(90deg,#f54cae 0 39%,#ffd36a 40% 51%,#de36a1 52%); box-shadow:0 13px 22px #7e28712c; animation:gift-bob 3.8s ease-in-out infinite; }
    .gift::before { position:absolute; top:-13px; left:-7px; width:101px; height:17px; content:""; border-radius:5px; background:linear-gradient(90deg,#ff78c2 0 39%,#ffe394 40% 51%,#ed69ba 52%); }
    .gift::after { position:absolute; top:-29px; left:32px; width:26px; height:20px; content:""; border:5px solid #ffcb57; border-radius:50% 50% 0 50%; transform:rotate(20deg); }
    .gift i { position:absolute; top:-29px; left:42px; width:26px; height:20px; border:5px solid #ffcb57; border-radius:50% 50% 50% 0; transform:rotate(-20deg); }
    .gift-two { right:11%; bottom:8%; transform:scale(.72); animation-delay:-1.5s; }
    .confetti { position:absolute; color:#f6a900; font-size:1.5rem; animation:confetti-drift 4s ease-in-out infinite; }
    .confetti-one { top:17%; left:23%; }.confetti-two { top:33%; right:27%; color:#c024d2; animation-delay:-1.3s; }.confetti-three { bottom:19%; left:36%; color:#ff4d98; animation-delay:-2.5s; }
    .admin-mode .tag { display:table; margin:0 auto 14px; }
    .admin-mode h1,.admin-mode>.sub { text-align:center; }
    .admin-plan-panel { margin:23px 0 25px; padding:20px; border:1px solid #eee2ea; border-radius:19px; background:linear-gradient(135deg,#fff,#fcf6fa); box-shadow:0 8px 24px #4e2b430a; }
    .section-kicker { color:#9a6682; font-size:.67rem; font-weight:850; letter-spacing:.13em; }
    .plan-select { position:relative; margin:12px 0 13px; }
    .plan-select select { width:100%; appearance:none; padding:13px 45px 13px 14px; border:1px solid #dfcbd8; border-radius:12px; outline:0; background:#fff; color:#392839; font:600 .9rem Inter,Arial,sans-serif; box-shadow:0 2px 6px #39223808; transition:border-color .18s,box-shadow .18s; }
    .plan-select select:focus { border-color:#a35e82; box-shadow:0 0 0 4px #a35e821a; }
    .select-chevron { position:absolute; right:15px; bottom:9px; color:#8f3c66; font-size:1.35rem; pointer-events:none; }
    .plan-summary { display:flex; align-items:center; gap:12px; padding:13px; border:1px solid #f0e5ec; border-radius:13px; background:#fff; }
    .plan-summary-icon { display:grid; place-items:center; width:39px; height:39px; flex:none; border-radius:12px; background:linear-gradient(145deg,#f7e4ed,#ead9e9); color:#8f3c66; }
    .plan-summary strong { display:block; color:#382538; font-family:Georgia,serif; font-size:.95rem; }
    .plan-summary p { margin:3px 0 8px; color:#827581; font-size:.76rem; line-height:1.45; }
    .limit-chip { display:inline-flex; margin:0 6px 0 0; padding:4px 8px; border-radius:99px; background:#f8eff4; color:#79516b; font-size:.67rem; font-weight:750; }
    .admin-steps-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; margin:0 1px 12px; }
    .admin-steps-heading h2 { margin:5px 0 3px; color:#382538; font:500 1.25rem Georgia,serif; }
    .admin-steps-heading p { margin:0; color:#827581; font-size:.75rem; }
    .selection-count { display:grid; place-items:center; width:48px; height:48px; border:1px solid #ead5e1; border-radius:15px; background:#fbf1f6; color:#853d63; font-size:1.1rem; font-weight:850; }
    .selection-count small { margin-top:-9px; color:#9c8292; font-size:.57rem; font-weight:700; }
    .admin-mode .step-picker { grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px; max-height:300px; padding:3px 4px 8px 1px; overflow-y:auto; scrollbar-color:#d8b9cb #f7eff4; scrollbar-width:thin; }
    .admin-mode .step-option { position:relative; display:grid; grid-template-columns:37px 1fr 20px; align-items:center; gap:9px; min-height:66px; padding:10px; border:1px solid #e9dce5; border-radius:14px; background:#fff; cursor:pointer; box-shadow:0 3px 10px #39223806; transition:transform .18s,border-color .18s,box-shadow .18s,background .18s; }
    .admin-mode .step-option:hover:not(:has(input:disabled)) { transform:translateY(-2px); border-color:#d0a6bc; box-shadow:0 8px 18px #39223811; }
    .admin-mode .step-option:has(input:checked) { border-color:#a75f84; background:linear-gradient(140deg,#fff9fc,#f9edf4); box-shadow:inset 0 0 0 1px #a75f8422,0 4px 12px #8d456510; }
    .admin-mode .step-option:has(input:disabled:not(:checked)) { opacity:.42; cursor:not-allowed; background:#f8f6f7; }
    .admin-mode .step-option input { position:absolute; width:1px; height:1px; opacity:0; }
    .step-icon { display:grid; place-items:center; width:37px; height:37px; border-radius:12px; background:#f7edf3; font-size:1.05rem; }
    .step-copy { display:grid; gap:4px; min-width:0; }
    .step-copy strong { color:#443442; font-size:.78rem; }
    .step-copy small { overflow:hidden; color:#938692; font-size:.65rem; text-overflow:ellipsis; white-space:nowrap; }
    .step-check { display:grid; place-items:center; width:19px; height:19px; border:1px solid #dfd2dc; border-radius:50%; color:transparent; font-size:.65rem; }
    .admin-mode .step-option:has(input:checked) .step-check { border-color:#8e4569; background:#8e4569; color:white; }
    .admin-mode .field { margin-top:20px; }
    .admin-note { display:flex; align-items:center; gap:7px; padding:10px 12px; border-radius:10px; background:#f8f2f6; }
    .admin-contact-fields { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:17px; }.admin-contact-fields .field { min-width:0; }.admin-mode .primary-btn { margin-top:12px; padding:15px 18px; border-radius:13px; box-shadow:0 10px 20px #e6004c22; transition:transform .18s ease,box-shadow .18s ease; }.admin-mode .primary-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 14px 25px #e6004c33; }
    @media(max-width:560px) { .start-card.admin-mode { padding:25px 18px; }.admin-mode .step-picker { grid-template-columns:1fr; }.plan-summary { align-items:flex-start; }.admin-contact-fields { grid-template-columns:1fr; gap:0; } }
    .tag {
      display: inline-flex;
      align-items:center;
      gap:6px;
      background: linear-gradient(120deg,#fff0f6,#f9e7f1);
      color: #9e426b;
      font-size: 0.72rem;
      font-weight: 700;
      padding: 7px 13px;
      border-radius: 999px;
      margin-bottom: 10px;
      letter-spacing:.045em;
      box-shadow:inset 0 0 0 1px #f0dce7;
    }
    h1 {
      font-family: 'Caveat', cursive;
      font-size: clamp(2.7rem,6vw,3.8rem);
      background:linear-gradient(100deg,#4b087d 4%,#9c0eae 56%,#e10b79 100%);
      background-clip:text;
      -webkit-background-clip:text;
      color:transparent;
      margin: 0 0 8px;
      line-height: 1.05;
      letter-spacing:-.025em;
      text-shadow:0 8px 24px #a6208b12;
    }
    .sub {
      color: #61416a;
      font-size: 0.96rem;
      line-height:1.55;
      margin: 0 0 24px;
    }
    .field {
      text-align: left;
      margin-bottom: 14px;
    }
    label {
      display: block;
      font-size: 0.82rem;
      font-weight: 600;
      color: #7a2236;
      margin-bottom: 5px;
    }
    input {
      width: 100%;
      min-height:50px;
      padding: 12px 15px;
      border-radius: 12px;
      border: 1px solid #ecd8e3;
      background: linear-gradient(180deg,#fff 0%,#fffafd 100%);
      font-size: 0.92rem;
      box-sizing: border-box;
      color:#3f2b3b;
      box-shadow:0 3px 10px #46223a08;
      transition:border-color .2s ease,box-shadow .2s ease,background .2s ease;
    }
    input::placeholder { color:#b29eac; }
    input:focus { outline:0; border-color:#b76d93; background:#fff; box-shadow:0 0 0 4px #b76d931c,0 5px 14px #46223a0a; }
    .primary-btn {
      width: 100%;
      border: none;
      min-height:52px;
      border-radius: 15px;
      padding: 13px 18px;
      font-size: 0.94rem;
      font-weight: 600;
      color: #fff;
      background: linear-gradient(105deg, #ff2184 0%, #e4009b 53%, #8b20e5 100%);
      cursor: pointer;
      box-shadow:0 12px 26px #bc168544,inset 0 1px 0 #ffffff55;
      transition:transform .18s cubic-bezier(.2,.75,.25,1),box-shadow .18s ease,filter .18s ease;
      touch-action:manipulation;
    }
    .primary-btn:hover:not(:disabled) { transform:translateY(-2px); filter:saturate(1.07); box-shadow:0 14px 26px #d9145838,inset 0 1px 0 #ffffff35; }
    .primary-btn:active:not(:disabled) { transform:scale(.985); box-shadow:0 5px 13px #d9145828; }
    .primary-btn:disabled { opacity:.65; cursor:wait; box-shadow:none; }
    .change-email,.plans-link { min-height:44px; touch-action:manipulation; }
    .step-option { min-height:52px; touch-action:manipulation; transition:transform .18s ease,border-color .18s ease,background .18s ease,box-shadow .18s ease; }
    .step-option:active { transform:scale(.985); }
    :where(button,a,input,select,.step-option):focus-visible { outline:3px solid #b76d9366; outline-offset:3px; }
    .err {
      color: #b5174c;
      font-size: 0.82rem;
      font-weight: 600;
      margin-bottom: 10px;
    }
    .plan-badge { display:grid; gap:4px; margin:4px 0 13px; padding:11px; border:1px solid #ecd6e0; border-radius:12px; background:#fff7fa; color:#7a2236; font-size:.84rem; font-weight:700; }.plan-badge span,.step-count { color:#8c3b52; font-size:.76rem; font-weight:500; }.step-picker { display:grid; grid-template-columns:1fr 1fr; gap:7px; max-height:230px; overflow:auto; margin-bottom:8px; text-align:left; }.step-option { display:grid; grid-template-columns:18px 1fr; gap:4px 7px; padding:9px; border:1px solid #f0dce5; border-radius:10px; background:#fffafb; color:#7a2236; font-size:.78rem; }.step-option small { grid-column:2; color:#8c3b52; font-size:.7rem; }.step-count { margin:4px 0 13px; }
    .change-email { margin-top:10px; border:0; background:transparent; color:#8c3b52; text-decoration:underline; cursor:pointer; }
    .admin-note { margin:0 0 14px; color:#8c3b52; font-size:.82rem; }
    .plans-link { display:inline-flex; align-items:center; gap:6px; margin-top:9px; color:#8f3c66; font-size:.84rem; font-weight:700; text-decoration:none; }.plans-link:hover { color:#b5174c; text-decoration:underline; }
    @media(max-width:760px) { .start-wrap { padding:24px; }.start-card:not(.admin-mode) { max-width:540px; padding:34px 34px; }.start-card.admin-mode { max-width:620px; }.cake-stand { left:-58px; bottom:7%; transform:scale(.65); transform-origin:bottom left; opacity:.56; }.balloon { right:-22px; transform:scale(.72); opacity:.72; }.balloon-gold { right:-39px; }.balloon-violet { right:-7px; }.gift { right:-40px; transform:scale(.65); opacity:.58; }.gift-two { right:-10px; opacity:.46; } }
    @media(max-width:560px) { .start-wrap { padding:18px 14px; }.start-card:not(.admin-mode) { max-width:470px; padding:29px 23px; border-radius:25px; }.start-card.admin-mode { padding:24px 18px; }.admin-mode .step-picker { grid-template-columns:1fr; max-height: min(38vh,300px); }.admin-steps-heading { align-items:flex-start; }.admin-steps-heading h2 { font-size:1.12rem; }.admin-steps-heading p { max-width:260px; line-height:1.4; }.admin-contact-fields { grid-template-columns:1fr; gap:0; }.plan-summary { align-items:flex-start; }.cake-stand { opacity:.25; transform:scale(.5); }.gift { opacity:.28; }.gift-two { opacity:.2; }.balloon { opacity:.35; }.light-string { opacity:.45; }.confetti { opacity:.45; }.start-card h1 { font-size:clamp(2.35rem,10vw,2.8rem); }.sub { font-size:.9rem; }.start-card input,.start-card select { min-height:50px; font-size:16px; } }
    @media(max-width:370px) { .start-wrap { padding:12px 10px; }.start-card:not(.admin-mode) { padding:25px 17px; }.start-card.admin-mode { padding:22px 14px; }.tag { font-size:.62rem; padding:7px 10px; }.admin-plan-panel { padding:15px; }.selection-count { flex:none; width:42px; height:42px; }.plan-badge { overflow-wrap:anywhere; } }
    @media(max-height:650px) and (min-width:561px) { .start-wrap { align-items:start; padding-top:24px; padding-bottom:24px; }.start-card.admin-mode { margin:auto; }.party-scene { position:fixed; } }
    @keyframes card-arrive { from { opacity:0; transform:translateY(16px) scale(.985); } to { opacity:1; transform:translateY(0) scale(1); } }
    @keyframes ambient-drift { 0%,100% { transform:translate3d(0,0,0) rotate(0); } 50% { transform:translate3d(0,-12px,0) rotate(5deg); } }
    @keyframes twinkle { from { opacity:.72; transform:scale(.9); } to { opacity:1; transform:scale(1.12); } }
    @keyframes balloon-float { 0%,100% { translate:0 0; rotate:-3deg; } 50% { translate:0 -13px; rotate:3deg; } }
    @keyframes gift-bob { 0%,100% { translate:0 0; } 50% { translate:0 -6px; } }
    @keyframes confetti-drift { 0%,100% { translate:0 0; rotate:0deg; } 50% { translate:9px -12px; rotate:24deg; } }

    .payment-field { border:0; padding:0; min-width:0; margin-inline:0; }
    .payment-field legend { padding:0; margin-bottom:9px; font-size:.82rem; font-weight:700; color:#7a2236; }
    .payment-options { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
    .payment-option {
      --status-color:#9a641c;
      --status-soft:#fff5df;
      position:relative; display:grid; grid-template-columns:38px minmax(0,1fr) 19px; align-items:center;
      gap:9px; min-height:66px; margin:0; padding:11px; border:1px solid #e6dce4;
      border-radius:13px; background:#fff; color:#6b5967; cursor:pointer;
      transition:background .2s,border-color .2s,box-shadow .2s,transform .2s;
    }
    .payment-option.received { --status-color:#24734a; --status-soft:#eaf8ef; }
    .payment-option.selected { border-color:var(--status-color); background:var(--status-soft); color:var(--status-color); box-shadow:0 4px 12px #3020300c; }
    .payment-option:hover { transform:translateY(-1px); border-color:var(--status-color); }
    .payment-option input { position:absolute; inset:0; opacity:0; width:100%; height:100%; min-height:0; margin:0; padding:0; cursor:pointer; }
    .payment-option:focus-within { outline:3px solid #b76d9366; outline-offset:3px; }
    .payment-status-icon { display:grid; place-items:center; width:38px; height:38px; border-radius:11px; background:var(--status-soft); color:var(--status-color); font-size:1.1rem; }
    .payment-option.selected .payment-status-icon { background:var(--status-color); color:#fff; }
    .payment-status-label { font-size:.83rem; font-weight:750; line-height:1.35; }
    .payment-status-check { display:grid; place-items:center; width:19px; height:19px; border:1px solid #d8cbd5; border-radius:50%; background:#fff; }
    .payment-option.selected .payment-status-check { border-color:var(--status-color); }
    .payment-option.selected .payment-status-check::after { content:''; width:9px; height:9px; border-radius:50%; background:var(--status-color); }
    @media(max-width:480px) { .payment-options { grid-template-columns:1fr; } .payment-option { min-height:60px; } }
    @media(prefers-reduced-motion:reduce) { *,*::before,*::after { scroll-behavior:auto!important; animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; } }
  `]
})
export class StartSurpriseComponent implements OnInit {
  email = '';
  name = '';
  contactName = '';
  contactPhone = '';
  contactEmail = '';
  manualPaymentDone = false;
  saving = false;
  errorMsg = '';
  noPlanFound = false;
  checking = false;
  enrollment: EnrollmentLead | null = null;
  existingProject: { uniqueId: string; name: string } | null = null;
  activePlan: PlanConfig | null = null;
  availableSteps = STEP_REGISTRY;
  selectedStepIds = ['step1'];
  isAdminMode = false;
  adminChecked = false;
  adminPlans: PlanConfig[] = [];
  adminPlanId: PlanConfig['id'] = 'premium';
  get activeAdminPlan(): PlanConfig | null { return this.adminPlans.find(plan => plan.id === this.adminPlanId) || null; }
  get selectedPlan(): PlanConfig | null {
    return this.isAdminMode ? this.activeAdminPlan : this.activePlan;
  }

  get stepLimit(): number {
    return getPlanStepLimit(this.selectedPlan);
  }

  get isPremiumPlan(): boolean { return this.selectedPlan?.id === 'premium'; }
  get selectionLimit(): number { return this.isPremiumPlan ? this.stepLimit - 1 : this.stepLimit; }
  get selectionCount(): number {
    return this.isPremiumPlan ? this.selectedStepIds.filter(id => id !== 'step1').length : this.selectedStepIds.length;
  }
  constructor(
    private rtdbService: SurpriseRtdbService,
    private authService: AdminAuthService,
    private router: Router,
    private route: ActivatedRoute,
    private formsAccess: FormsAccessService
  ) {}

  async ngOnInit(): Promise<void> {
    this.formsAccess.clear();
    if (this.route.snapshot.queryParamMap.get('returnTo') !== 'admin') return;
    this.adminChecked = true;
    if (await this.authService.isSignedIn()) {
      this.isAdminMode = true;
      this.adminPlans = await this.rtdbService.getPlans();
      this.adminPlanId = this.adminPlans[0]?.id || 'premium';
      this.onAdminPlanChange();
      return;
    }
    await this.router.navigateByUrl('/start-surprise', { replaceUrl: true });
  }

  async checkEnrollment(): Promise<void> {
    this.checking = true; this.errorMsg = ''; this.noPlanFound = false;
    try {
      const enrollment = await this.rtdbService.findEnrollmentByEmail(this.email);
      if (!enrollment) { this.noPlanFound = true; this.errorMsg = 'No paid plan was found for this email. Submit a plan request and wait for payment approval.'; return; }
      const existingProject = await this.rtdbService.getProjectForEnrollment(enrollment);
      const plans = await this.rtdbService.getPlans();
      this.activePlan = plans.find(plan => plan.id === enrollment.plan) || null;
      if (!this.activePlan) { this.errorMsg = 'The plan configuration could not be loaded.'; return; }
      this.enrollment = enrollment;
      this.existingProject = existingProject;
      this.selectedStepIds = enrollment.plan === 'pro-premium' ? this.availableSteps.map(step => step.id) : ['step1'];
      this.errorMsg = '';
      this.noPlanFound = false;
    } catch (error) { this.errorMsg = error instanceof Error ? error.message : 'Could not check your plan.'; }
    finally { this.checking = false; }
  }

  toggleStep(id: string, selected: boolean): void {
    if (id === 'step1') return;
    if (selected && this.selectedStepIds.length < this.stepLimit) this.selectedStepIds = [...this.selectedStepIds, id];
    else if (!selected) this.selectedStepIds = this.selectedStepIds.filter(stepId => stepId !== id);
  }

  onAdminPlanChange(): void { this.selectedStepIds = this.adminPlanId === 'pro-premium' ? this.availableSteps.map(step => step.id) : ['step1']; }

  async continueExisting(): Promise<void> {
    if (!this.existingProject || !this.enrollment) return;
    this.formsAccess.grant(this.existingProject.uniqueId);
    await this.router.navigate(['/forms', this.existingProject.uniqueId]);
  }

  useAnotherEmail(): void {
    this.formsAccess.clear();
    this.enrollment = null;
    this.activePlan = null;
    this.existingProject = null;
    this.email = '';
    this.errorMsg = '';
    this.noPlanFound = false;
  }

  async onStart(): Promise<void> {
    if (this.saving) return;
    if (!this.name.trim()) {
      this.errorMsg = 'Please enter the recipient name.';
      return;
    }
    this.saving = true;
    this.errorMsg = '';
    try {
      if (this.isAdminMode) {
        if (!await this.authService.isSignedIn()) throw new Error('Your admin session has ended. Sign in again to create a surprise.');
        if (!this.activeAdminPlan || !this.selectedStepIds.includes('step1') || this.selectedStepIds.length > this.stepLimit) {
          throw new Error('Choose a plan and select steps within its limit.');
        }
        if (!this.contactName.trim() || !this.contactPhone.trim() || !this.contactEmail.trim()) throw new Error('Enter the customer name, email, and phone number.');
        const enrollmentId = await this.rtdbService.createEnrollment({
          name: this.contactName.trim(),
          email: this.contactEmail.trim(),
          phone: this.contactPhone.trim(),
          plan: this.activeAdminPlan.id,
          price: this.activeAdminPlan.price,
          isManual: true,
          paymentDone: this.manualPaymentDone
        });
        await this.rtdbService.createProject(this.name, 0, {
          selectedStepIds: this.selectedStepIds,
          planId: this.activeAdminPlan.id,
          enrollmentId,
          ownerEmail: this.contactEmail,
          contactName: this.contactName,
          contactPhone: this.contactPhone,
          isManual: true
        });
        await this.router.navigate(['/admin']);
        return;
      }
      if (this.existingProject) {
        await this.continueExisting();
        return;
      }
      if (!this.enrollment || !this.selectedStepIds.includes('step1')) throw new Error('Check a paid plan and keep Step 1 selected.');
      if (this.selectedStepIds.length > this.stepLimit) throw new Error('Select steps within your plan limit.');
      const project = await this.rtdbService.createProject(this.name, 0, {
        selectedStepIds: this.selectedStepIds,
        planId: this.enrollment.plan,
        enrollmentId: this.enrollment.id,
        ownerEmail: this.enrollment.email,
        contactName: this.enrollment.name,
        contactPhone: this.enrollment.phone
      });
      if (this.route.snapshot.queryParamMap.get('returnTo') === 'admin') {
        await this.router.navigate(['/admin']);
      } else {
        this.formsAccess.grant(project.uniqueId);
        await this.router.navigate(['/forms', project.uniqueId]);
      }
    } catch (e: any) {
      this.errorMsg = e?.message || 'Failed to save to database.';
    } finally {
      this.saving = false;
    }
  }
}
