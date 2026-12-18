import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PlanConfig, SurpriseRtdbService, DEFAULT_PLANS, STEP_REGISTRY, PaymentSettings, EnrollmentLead, validatePaymentScreenshot } from '../services/birthday-project.service';

import * as QRCode from 'qrcode';

type PlanId = 'premium' | 'pro-premium';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <main class="site-shell">
      <header class="site-header">
        <a class="brand" routerLink="/" aria-label="quicks-surprise home"><span class="brand-mark" aria-hidden="true">Q</span><span>quicks-surprise</span></a>
        <nav aria-label="Main navigation">
          <a href="#how-it-works">How it works</a><a href="#plans">Plans</a>
          <a routerLink="/admin/login" class="admin-link">Admin login</a>
          <a routerLink="/start-surprise" class="nav-cta">Start creating <span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow"><span class="eyebrow-dot"></span> MAKE THEIR DAY FEEL LIKE THEIRS</span>
          <h1>For your person.<br><em>Make it a moment.</em></h1>
          <p class="hero-text">A birthday, anniversary, or just-because surprise for your girlfriend, boyfriend, partner, best friend, sibling, or a neighbor who feels like family. Make it personal, playful, and unmistakably theirs.</p>
          <div class="hero-actions"><a href="#plans" class="primary-link">Find your plan <span>→</span></a><a href="#demo" class="text-link">See how it feels <span>↓</span></a></div>
          <div class="hero-note"><span class="note-heart">♥</span><span>Thoughtful surprises for every kind of favorite person, in every kind of relationship.</span></div>
        </div>
        <div class="hero-art" aria-label="A preview of a digital birthday surprise">
          <div class="art-glow"></div>
          <div class="memory-orbit orbit-one" aria-hidden="true"><span>♡</span><small>your story</small></div>
          <div class="memory-orbit orbit-two" aria-hidden="true"><span>✦</span><small>their smile</small></div>
          <div class="memory-orbit orbit-three" aria-hidden="true"><span>✿</span><small>just because</small></div>
          <div class="floating-note note-top"><span>✦</span> made just for you</div>
          <div class="phone-card">
            <div class="phone-top"><span></span><span></span><span></span></div>
            <div class="phone-content"><div class="mini-kicker">A LITTLE NOTE FOR</div><div class="mini-name">Your favorite<br>person<span>.</span></div><div class="mini-flower">✿</div><div class="mini-message">Tap into a day full of<br>memories, wishes & smiles.</div><div class="mini-button">Open your surprise&nbsp; →</div></div>
          </div>
          <div class="floating-note note-bottom"><span>♥</span> their own little world</div>
          <span class="sparkle sparkle-one">✳</span><span class="sparkle sparkle-two">✧</span><span class="sparkle sparkle-three">✦</span>
        </div>
      </section>

      <section class="occasion-strip" aria-label="People and occasions">
        <span class="occasion-pill">Girlfriend or boyfriend</span><i></i><span class="occasion-pill">Anniversary</span><i></i><span class="occasion-pill">Best friend</span><i></i><span class="occasion-pill">Sibling</span><i></i><span class="occasion-pill">Neighbor like family</span>
      </section>

      <section class="section how-section" id="how-it-works">
        <div class="section-heading"><span class="eyebrow">THOUGHTFUL, WITHOUT THE FUSS</span><h2>From your idea to their <em>favorite memory.</em></h2></div>
        <div class="how-grid">
          <article class="how-card"><span class="step-no">01</span><div class="how-icon">✿</div><h3>Choose your moments</h3><p>Pick the plan that fits your idea, then choose the scenes you want them to discover.</p><div class="card-visual visual-moments" aria-hidden="true"><span>🎂</span><span>🥂</span><span>💌</span></div></article>
          <article class="how-card"><span class="step-no">02</span><div class="how-icon">♡</div><h3>Make it unmistakably theirs</h3><p>Add your words, favorite photos, shared jokes, and all the little details that make them smile.</p><div class="card-visual visual-personal" aria-hidden="true"><span>you</span><i>+</i><span>them</span></div></article>
          <article class="how-card"><span class="step-no">03</span><div class="how-icon">↗</div><h3>Give them the moment</h3><p>Share their private link and let your favorite person open a surprise made just for them.</p><div class="card-visual visual-share" aria-hidden="true"><span>✉</span><i></i><b>♡</b></div></article>
        </div>
      </section>

      <section class="demo-section" id="demo">
        <div class="demo-copy"><span class="eyebrow">TAKE A QUICK LOOK</span><h2>A tiny preview of<br><em>the big smile.</em></h2><p>See how a surprise can unfold, from the first hello to the final heartfelt moment.</p><a routerLink="/start-surprise" class="text-link">Create your own <span>→</span></a></div>
        <div class="video-frame">
          <video controls preload="none" poster="https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=720&q=70" aria-label="Sample birthday celebration video">
            <source src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" type="video/mp4" />
            Your browser does not support embedded video.
          </video>
          <span class="video-caption">A sample moment · Demo preview</span>
        </div>
      </section>

      <section class="section plans-section" id="plans">
        <div class="section-heading"><span class="eyebrow">PICK YOUR KIND OF MAGIC</span><h2>Two ways to make it <em>unforgettable.</em></h2><p>Start with a handful of meaningful moments or open up the full experience.</p></div>
        <div class="plan-grid">
          <article class="plan-card">
            <span class="plan-label">A lovely beginning</span><h3>{{ plan('premium').name }}</h3><p class="plan-description">{{ plan('premium').description }}</p>
            <div class="price"><span>₹</span>{{ plan('premium').price }} <small>{{ plan('premium').duration }}</small></div>
            <div class="plan-rule"></div><ul><li>Choose up to {{ plan('premium').maxSteps }} surprise steps plus the included vault</li><li>Personalize words and details</li><li>{{ plan('premium').duration }} access</li></ul>
            <button type="button" class="plan-button secondary" (click)="choosePlan('premium')">Choose {{ plan('premium').name }} <span>→</span></button>
          </article>
          <article class="plan-card featured">
            <span class="popular-tag">THE FULL STORY</span><span class="plan-label">For every little detail</span><h3>{{ plan('pro-premium').name }}</h3><p class="plan-description">{{ plan('pro-premium').description }}</p>
            <div class="price"><span>₹</span>{{ plan('pro-premium').price }} <small>{{ plan('pro-premium').duration }}</small></div>
            <div class="plan-rule"></div><ul><li>Access to all {{ plan('pro-premium').maxSteps }} surprise steps</li><li>Full customization options</li><li>{{ plan('pro-premium').duration }} access</li></ul>
            <button type="button" class="plan-button primary" (click)="choosePlan('pro-premium')">Choose {{ plan('pro-premium').name }} <span>→</span></button>
          </article>
        </div>
        <p class="payment-note">Pay through UPI, then upload your payment screenshot for verification.</p><button type="button" class="existing-payment-button" (click)="choosePlan(null)"><i class="fa-solid fa-qrcode" aria-hidden="true"></i> Pay / upload payment screenshot</button>
      </section>

      <section class="enroll-section" id="enroll" *ngIf="enrollmentOpen">
        <div class="enroll-card">
          <button class="close-enroll" type="button" aria-label="Close enrollment form" (click)="closeEnrollment()" [disabled]="savingLead">×</button>
          <span class="eyebrow">LET’S GET YOUR SURPRISE STARTED</span>
          <h2>{{ paymentOpen ? 'Complete your payment' : 'Find your surprise plan' }}</h2>
          <form (ngSubmit)="contactChecked ? openPayment() : checkPaymentContact()" novalidate>
            <div class="contact-row">
              <div><label for="lead-email">Email address *</label><input id="lead-email" name="email" type="email" required autocomplete="email" [(ngModel)]="leadEmail" [readOnly]="contactChecked || savingLead" (ngModelChange)="emailError = ''" (blur)="validateEmailField()" [class.invalid]="emailError" [attr.aria-invalid]="!!emailError" aria-describedby="lead-email-error" placeholder="you@example.com" /><small class="field-error" id="lead-email-error" *ngIf="emailError">{{ emailError }}</small></div>
              <div><label for="lead-phone">Contact number *</label><input id="lead-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel" [(ngModel)]="leadPhone" [readOnly]="contactChecked || savingLead" (ngModelChange)="phoneError = ''" (blur)="validatePhoneField()" [class.invalid]="phoneError" [attr.aria-invalid]="!!phoneError" aria-describedby="lead-phone-error" placeholder="e.g. +91 98765 43210" /><small class="field-error" id="lead-phone-error" *ngIf="phoneError">{{ phoneError }}</small></div>
            </div>
            <button *ngIf="!contactChecked" class="submit-lead" type="submit" [disabled]="savingLead">{{ savingLead ? 'Checking...' : 'Check email and phone' }}</button>
            <button *ngIf="contactChecked && !paymentOpen" type="button" class="checkout-back" (click)="backToContact()" [disabled]="savingLead">Edit contact details</button>
            <ng-container *ngIf="contactChecked && !paymentOpen">
              <div class="saved-plan-card" *ngIf="existingEnrollment as existing">
                <span class="saved-plan-icon" aria-hidden="true"><i class="fa-solid fa-circle-check"></i></span>
                <span><small>Saved plan found</small><strong>{{ plan(existing.plan).name }}</strong></span><strong>₹{{ existing.price }}</strong>
              </div>
              <div class="payment-state" *ngIf="existingEnrollment?.paymentDone">Your payment is approved. <a routerLink="/start-surprise" (click)="closeEnrollment()">Start your surprise →</a></div>
              <div class="payment-state" *ngIf="!existingEnrollment?.paymentDone && existingEnrollment?.paymentScreenshotPath">Payment screenshot already received. Your request is awaiting admin approval.</div>
              <ng-container *ngIf="!existingEnrollment">
                <label for="payment-plan">Choose plan *</label>
                <select id="payment-plan" name="plan" [(ngModel)]="selectedPlan" required [disabled]="savingLead">
                  <option [ngValue]="null" disabled>Select Premium or Pro Premium</option>
                  <option *ngFor="let option of plans" [ngValue]="option.id">{{ option.name }} · ₹{{ option.price }}</option>
                </select>
                <label for="lead-name">Your name *</label><input id="lead-name" name="name" type="text" required autocomplete="name" [(ngModel)]="leadName" placeholder="What should we call you?" />
                <div class="custom-field" *ngFor="let field of activePlan?.fields"><label [for]="'custom-' + field.key">{{ field.label }}{{ field.required ? ' *' : '' }}</label><input [id]="'custom-' + field.key" [name]="'custom-' + field.key" [type]="field.type" [required]="field.required" [(ngModel)]="customAnswers[field.key]" [placeholder]="'Enter ' + field.label.toLowerCase()" /></div>
              </ng-container>
              <button *ngIf="!existingEnrollment?.paymentDone && !existingEnrollment?.paymentScreenshotPath" class="submit-lead" type="submit" [disabled]="savingLead || !selectedPlan">{{ savingLead ? 'Loading QR...' : 'Show payment QR · ₹' + planPrice }}</button>
            </ng-container>
            <p class="form-error" role="alert" *ngIf="formError && !paymentOpen">{{ formError }}</p>
          </form>
          <section class="checkout-panel" *ngIf="paymentOpen" aria-label="UPI payment">
            <button type="button" class="checkout-back" (click)="backToContact()" [disabled]="savingLead">← Edit contact details</button>
            <div class="checkout-total"><span>{{ activePlan?.name }}</span><strong>₹{{ planPrice }}</strong></div>
            <div class="checkout-qr">
              <img [src]="paymentQr" alt="Scan this UPI QR code to pay the selected plan amount" />
              <strong>{{ paymentSettings.payeeName }}</strong><span>{{ paymentSettings.upiId }}</span>
            </div>
            <p class="checkout-help">Scan using your UPI app, or open the app on this phone.</p>
            <button type="button" class="upi-open" (click)="openUpiApp()" [disabled]="savingLead"><i class="fa-solid fa-mobile-screen-button" aria-hidden="true"></i> Open UPI app</button>
            
            <label class="receipt-upload" for="payment-receipt">
              <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
              <span><strong>{{ paymentScreenshot ? paymentScreenshot.name : 'Upload payment screenshot *' }}</strong><small>JPG, PNG or WebP · up to 5 MB</small></span>
            </label>
            <input class="receipt-file-input" id="payment-receipt" type="file" accept="image/png,image/jpeg,image/webp" (change)="selectPaymentScreenshot($event)" [disabled]="savingLead" />
            <img *ngIf="paymentPreview" class="receipt-preview" [src]="paymentPreview" alt="Selected payment screenshot" />
            <p class="form-error" role="alert" *ngIf="formError">{{ formError }}</p>
            <button class="submit-lead" type="button" (click)="submitEnrollment()" [disabled]="savingLead || !paymentScreenshot">{{ savingLead ? 'Submitting payment proof...' : 'Submit payment proof' }}</button>
            <small class="checkout-note">Your request will remain pending until the admin verifies the payment.</small>
          </section>
        </div>
      </section>
      <section class="enroll-success" *ngIf="enrollmentSent" role="status"><span>✦</span><div><strong>Thanks, {{ leadName }}.</strong><p>Your payment proof is submitted. We will verify it and unlock your plan.</p></div><button type="button" (click)="enrollmentSent = false">Close</button></section>

      <footer class="site-footer"><a class="brand" routerLink="/"><span class="brand-mark" aria-hidden="true">Q</span><span>quicks-surprise</span></a><span>Thoughtful surprises, made personal.</span><div><a routerLink="/admin/login">Admin</a><a routerLink="/start-surprise">Start creating</a></div></footer>
    </main>
  `,
  styles: [`
    :host { display:block; --ink:#30232e; --muted:#756a74; --plum:#633e59; --rose:#a65d83; --line:#eadfe7; --paper:#fffdfa; }
    * { box-sizing:border-box; }
    .site-shell { overflow:hidden; color:var(--ink); background:#fcfafb; font-family:Inter,Arial,sans-serif; }
    .site-header { position:relative; z-index:2; display:flex; align-items:center; justify-content:space-between; width:min(1160px,calc(100% - 48px)); height:78px; margin:auto; border-bottom:1px solid #eee7ec; }
    .brand { display:inline-flex; align-items:center; gap:10px; color:var(--ink); font-family:Georgia,serif; font-size:1.02rem; font-weight:700; text-decoration:none; letter-spacing:-.02em; }
    .brand-mark { display:grid; place-items:center; width:31px; height:31px; border-radius:11px; background:var(--plum); color:white; font-family:Georgia,serif; font-size:1rem; }
    nav { display:flex; align-items:center; gap:27px; }
    nav a,.site-footer a { color:#625660; font-size:.82rem; font-weight:600; text-decoration:none; transition:color .18s ease; }
    nav a:hover,.site-footer a:hover { color:#a05279; }
    nav .admin-link { margin-left:8px; color:#796b76; }
    nav .nav-cta { padding:11px 15px; border-radius:10px; background:var(--plum); color:white; box-shadow:0 6px 18px #633e5922; }
    nav .nav-cta { transition:transform .2s ease,box-shadow .2s ease,background .2s ease; }
    nav .nav-cta:hover { transform:translateY(-2px); background:#754b69; box-shadow:0 11px 25px #633e5933; }
    .hero { display:grid; grid-template-columns:1.05fr .95fr; align-items:center; gap:54px; width:min(1160px,calc(100% - 48px)); min-height:572px; margin:auto; padding:52px 0 64px; }
    .hero-copy { position:relative; z-index:1; animation:rise-in .65s ease both; }
    .eyebrow { display:inline-flex; align-items:center; gap:8px; color:#8b5a78; font-size:.68rem; font-weight:800; letter-spacing:.13em; }
    .eyebrow-dot { width:7px; height:7px; border-radius:50%; background:#c27c9d; box-shadow:0 0 0 4px #c27c9d19; }
    h1 { margin:23px 0 17px; color:#30232e; font-family:Georgia,'Times New Roman',serif; font-size:clamp(3.6rem,7vw,6.3rem); font-weight:500; letter-spacing:-.075em; line-height:.97; }
    h1 em,.section-heading h2 em,.demo-copy h2 em { color:#a45d82; font-weight:500; }
    .hero-text { max-width:480px; color:#756a74; font-family:Georgia,serif; font-size:1.12rem; line-height:1.65; }
    .hero-actions { display:flex; align-items:center; gap:24px; margin-top:29px; }
    .primary-link { display:inline-flex; align-items:center; gap:19px; padding:14px 18px; border-radius:10px; background:var(--plum); color:white; font-size:.84rem; font-weight:700; text-decoration:none; box-shadow:0 9px 22px #633e5926; transition:transform .2s ease,box-shadow .2s ease; }
    .primary-link:hover { transform:translateY(-2px); box-shadow:0 13px 25px #633e5934; }
    .text-link { color:#6e5367; font-size:.84rem; font-weight:700; text-decoration:none; }
    .text-link span { margin-left:5px; color:#a45d82; }
    .hero-note { display:flex; align-items:center; gap:10px; max-width:410px; margin-top:37px; color:#8b7e89; font-size:.76rem; line-height:1.5; }
    .note-heart { display:grid; place-items:center; width:27px; height:27px; flex:none; border-radius:50%; background:#f4e9ef; color:#a45d82; }
    .hero-art { position:relative; display:grid; place-items:center; min-height:445px; isolation:isolate; }
    .hero-art { animation:fade-in .5s .08s ease both; }
    .art-glow { position:absolute; width:390px; height:390px; border-radius:50%; background:radial-gradient(circle,#f4e5ed 0,#f6edf2 50%,#fbf7f9 70%,transparent 71%); }
    .phone-card { position:relative; z-index:1; width:260px; min-height:369px; padding:10px; border:1px solid #eadfe7; border-radius:30px; background:#fff; box-shadow:0 16px 35px #48304720; transform:rotate(2deg); }
    .phone-top { display:flex; justify-content:center; gap:4px; padding:5px 0 13px; }
    .phone-top span { width:4px; height:4px; border-radius:50%; background:#d8cbd5; }
    .phone-content { position:relative; display:flex; min-height:322px; flex-direction:column; align-items:center; justify-content:center; overflow:hidden; padding:25px 17px; border-radius:22px; background:linear-gradient(160deg,#fbf1f6,#fffaf8 70%); text-align:center; }
    .phone-content:before,.phone-content:after { position:absolute; content:'✿'; color:#dfb9ce; font-size:1.7rem; opacity:.7; }
    .phone-content:before { top:18px; left:18px; transform:rotate(-22deg); }.phone-content:after { right:19px; bottom:19px; transform:rotate(18deg); }
    .mini-kicker { color:#9d728c; font-size:.56rem; font-weight:800; letter-spacing:.15em; }
    .mini-name { margin-top:13px; color:#50384c; font-family:Georgia,serif; font-size:2rem; line-height:1.05; letter-spacing:-.05em; }.mini-name span { color:#bc789a; }
    .mini-flower { margin:13px 0 4px; color:#bd7fa0; font-size:2.1rem; }
    .mini-message { color:#8b7b88; font-family:Georgia,serif; font-size:.76rem; line-height:1.5; }
    .mini-button { margin-top:19px; padding:10px 13px; border-radius:20px; background:#815b78; color:white; font-size:.64rem; font-weight:700; }
    .floating-note { position:absolute; z-index:2; display:flex; align-items:center; gap:8px; padding:11px 14px; border:1px solid #eee3eb; border-radius:12px; background:#fff; color:#6e596b; font-family:Georgia,serif; font-size:.75rem; box-shadow:0 6px 15px #48304714; }
    .floating-note span { color:#bd789a; }.note-top { top:66px; right:0; }.note-bottom { bottom:68px; left:0; }
    .memory-orbit { position:absolute; z-index:2; display:flex; align-items:center; gap:8px; padding:9px 12px; border:1px solid #f0e3eb; border-radius:99px; background:#ffffffed; color:#735468; }
    .memory-orbit span { display:grid; place-items:center; width:25px; height:25px; border-radius:50%; background:#f8eaf1; color:#a45d82; font-size:1rem; }
    .memory-orbit small { font-family:Georgia,serif; font-size:.72rem; white-space:nowrap; }
    .orbit-one { top:122px; left:4px; }.orbit-two { right:2px; bottom:142px; }.orbit-three { top:52px; right:35px; }
    .sparkle { position:absolute; color:#bb84a1; }.sparkle-one { top:85px; left:55px; font-size:1.2rem; }.sparkle-two { right:40px; bottom:116px; font-size:1.5rem; }.sparkle-three { top:152px; right:48px; font-size:.9rem; }
    .occasion-strip { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:12px 21px; min-height:72px; padding:13px 20px; border-top:1px solid #eee7ec; border-bottom:1px solid #eee7ec; background:linear-gradient(90deg,#fff,#fcf8fb,#fff); color:#796c77; font-family:Georgia,serif; font-size:.84rem; }
    .occasion-strip i { width:4px; height:4px; border-radius:50%; background:#c797b0; }
    .occasion-pill { padding:7px 11px; border:1px solid transparent; border-radius:99px; transition:transform .2s ease,color .2s ease,background .2s ease,border-color .2s ease; }
    .occasion-pill:hover { transform:translateY(-2px); border-color:#eee1e9; background:#fff; color:#8c4e71; box-shadow:0 5px 14px #3922380b; }
    .section { width:min(1080px,calc(100% - 48px)); margin:auto; padding:103px 0; }
    .section-heading { max-width:640px; margin:0 auto 43px; text-align:center; }
    .section-heading h2,.demo-copy h2 { margin:13px 0 11px; color:#392c38; font-family:Georgia,serif; font-size:clamp(2.1rem,4vw,3.35rem); font-weight:500; letter-spacing:-.055em; line-height:1.08; }
    .section-heading p,.demo-copy p { color:var(--muted); font-family:Georgia,serif; font-size:.98rem; line-height:1.65; }
    .how-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:15px; }
    .how-card { position:relative; min-height:255px; padding:24px; border:1px solid #ece3e9; border-radius:16px; background:linear-gradient(145deg,#fff,#fdfafd); box-shadow:0 8px 24px #39223808; transition:transform .24s cubic-bezier(.2,.75,.25,1),box-shadow .24s ease,border-color .24s ease; animation:rise-in .65s ease both; }
    .how-card:nth-child(2) { animation-delay:.1s; }.how-card:nth-child(3) { animation-delay:.2s; }
    .how-card:hover { transform:translateY(-5px); border-color:#dfc8d7; box-shadow:0 17px 35px #39223813; }
    .step-no { position:absolute; top:22px; right:22px; color:#c3b1bf; font-size:.7rem; font-weight:800; letter-spacing:.08em; }
    .how-icon { display:grid; place-items:center; width:41px; height:41px; border-radius:13px; background:#f6eaf1; color:#99617f; font-size:1.2rem; transition:transform .25s ease,background .25s ease; }
    .how-card:hover .how-icon { transform:rotate(-8deg) scale(1.08); background:#f1dfeb; }
    .how-card h3 { margin:20px 0 8px; color:#473747; font-family:Georgia,serif; font-size:1.05rem; font-weight:600; }
    .how-card p { margin:0; color:#837783; font-size:.82rem; line-height:1.65; }
    .card-visual { display:flex; align-items:center; min-height:51px; margin-top:17px; padding:9px 12px; border:1px solid #f1e7ee; border-radius:12px; background:linear-gradient(100deg,#fff8fb,#f8f1f6); }
    .visual-moments { gap:9px; }.visual-moments span { display:grid; place-items:center; width:32px; height:32px; border:1px solid #f0e2eb; border-radius:10px; background:white; font-size:1rem; transition:transform .2s ease; }.how-card:hover .visual-moments span:nth-child(odd) { transform:translateY(-3px) rotate(-5deg); }.how-card:hover .visual-moments span:nth-child(even) { transform:translateY(3px) rotate(5deg); }
    .visual-personal { gap:8px; color:#805a75; font-family:Georgia,serif; font-size:.76rem; }.visual-personal span { padding:7px 12px; border:1px solid #ead9e4; border-radius:99px; background:#fff; }.visual-personal i { color:#b47998; font-style:normal; }
    .visual-share { position:relative; justify-content:space-between; color:#a45d82; }.visual-share span,.visual-share b { display:grid; place-items:center; width:30px; height:30px; border-radius:50%; background:#fff; box-shadow:0 2px 8px #39223812; }.visual-share b { font-size:1rem; }.visual-share i { flex:1; height:1px; margin:0 10px; background:repeating-linear-gradient(90deg,#cda9be 0 4px,transparent 4px 8px); }
    .demo-section { display:grid; grid-template-columns:.7fr 1.3fr; align-items:center; gap:54px; padding:74px max(24px,calc((100% - 1080px)/2)); background:#f4eef3; }
    .demo-copy h2 { font-size:clamp(2.1rem,3.5vw,3rem); }.demo-copy p { max-width:340px; margin-bottom:21px; }
    .video-frame { position:relative; overflow:hidden; min-height:300px; border:7px solid #fff; border-radius:20px; background:#e5d6e0; box-shadow:0 20px 48px #3e2c3d1a; }
    .video-frame video { display:block; width:100%; max-height:390px; aspect-ratio:16/9; object-fit:cover; background:#e9dce5; }
    .video-caption { position:absolute; bottom:12px; left:13px; padding:6px 9px; border-radius:7px; background:#30232ecc; color:white; font-size:.65rem; pointer-events:none; }
    .plans-section { padding-bottom:112px; }.plans-section .section-heading { margin-bottom:39px; }
    .plan-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; max-width:800px; margin:auto; }
    .plan-card { position:relative; padding:28px; border:1px solid #e8dfe6; border-radius:18px; background:#fff; box-shadow:0 12px 32px #3922380b; transition:transform .28s cubic-bezier(.2,.75,.25,1),box-shadow .28s ease,border-color .28s ease; animation:rise-in .6s cubic-bezier(.2,.75,.25,1) both; }
    .plan-card:hover { transform:translateY(-6px) scale(1.008); border-color:#d9bfd0; box-shadow:0 24px 48px #39223818; }.plan-card.featured { border-color:#b98aa7; background:linear-gradient(150deg,#fff,#fcf6fa); animation-delay:.12s; }
    .popular-tag { position:absolute; top:0; right:24px; padding:7px 10px; border-radius:0 0 9px 9px; background:#805774; color:#fff; font-size:.57rem; font-weight:800; letter-spacing:.1em; }
    .plan-label { color:#9a718b; font-size:.7rem; font-weight:750; letter-spacing:.06em; }.plan-card h3 { margin:9px 0 7px; color:#3b2d39; font-family:Georgia,serif; font-size:1.6rem; font-weight:500; }
    .plan-description { min-height:42px; margin:0; color:#817681; font-size:.82rem; line-height:1.5; }
    .price { margin:17px 0 15px; color:#3a2c38; font-family:Georgia,serif; font-size:3.3rem; letter-spacing:-.07em; }.price>span { vertical-align:top; margin-right:3px; color:#9a718b; font-size:1.1rem; letter-spacing:0; }.price small { margin-left:6px; color:#8d808a; font-family:Inter,Arial,sans-serif; font-size:.7rem; letter-spacing:0; }
    .plan-rule { height:1px; background:#eee7ec; }.plan-card ul { display:grid; gap:12px; min-height:93px; margin:18px 0 20px; padding:0; list-style:none; }.plan-card li { color:#655963; font-size:.81rem; }.plan-card li:before { content:'✓'; margin-right:9px; color:#a35e83; font-weight:800; }
    .plan-button { display:flex; width:100%; align-items:center; justify-content:space-between; padding:13px 15px; border:1px solid #e4d8e1; border-radius:10px; background:white; color:#60465a; font-size:.82rem; font-weight:750; cursor:pointer; transition:transform .2s cubic-bezier(.2,.75,.25,1),box-shadow .2s ease,background .2s ease,border-color .2s ease; }.plan-button:hover { transform:translateY(-2px); box-shadow:0 9px 20px #39223816; }.plan-button.primary { border-color:#79546f; background:#79546f; color:white; }.plan-button.primary:hover { border-color:#936985; background:#8a617e; }
    .payment-note { margin:21px 0 0; color:#928691; font-size:.73rem; text-align:center; }
    .enroll-section { position:fixed; z-index:10; inset:0; display:grid; place-items:center; overflow:auto; padding:22px; background:#241a24ba; animation:fade-in .2s ease both; }
    .enroll-card { position:relative; width:min(100%,540px); margin:auto; padding:32px; border:1px solid #eee3eb; border-radius:21px; background:#fffdfd; box-shadow:0 30px 90px #1e132748; animation:rise-in .3s ease both; }
    .close-enroll { position:absolute; top:16px; right:16px; width:31px; height:31px; border:1px solid #eadfe7; border-radius:9px; background:white; color:#755d70; font-size:1.2rem; cursor:pointer; }
    .enroll-card h2 { margin:12px 0 6px; color:#362a35; font-family:Georgia,serif; font-size:2rem; font-weight:500; letter-spacing:-.04em; }.enroll-summary { margin:0 0 19px; color:#946780; font-size:.8rem; font-weight:700; }
    .enroll-card label { display:block; margin:12px 0 6px; color:#584653; font-size:.76rem; font-weight:700; }.enroll-card input { box-sizing:border-box; width:100%; min-height:43px; padding:10px 12px; border:1px solid #e8dfe6; border-radius:9px; background:#fff; color:#30232e; font:inherit; font-size:.86rem; }.enroll-card input:focus { outline:2px solid #b98aa7; outline-offset:1px; }.enroll-card input.invalid { border-color:#c7516f; background:#fff9fa; }.field-error { display:block; margin-top:5px; color:#a1284c; font-size:.7rem; line-height:1.4; }
    .contact-row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }.submit-lead { width:100%; min-height:45px; margin-top:19px; border:0; border-radius:10px; background:#79546f; color:white; font-weight:750; cursor:pointer; }.submit-lead:disabled { opacity:.6; cursor:wait; }.enroll-card form small { display:block; margin-top:10px; color:#948894; font-size:.68rem; line-height:1.5; text-align:center; }.form-error { color:#a1284c; font-size:.78rem; }

    .checkout-panel { display:grid; gap:12px; }
    .existing-payment-button { display:flex; align-items:center; justify-content:center; gap:8px; margin:13px auto 0; padding:12px 18px; min-height:44px; border:1px solid #d4b8cb; border-radius:12px; background:#fff; color:#79546f; font:inherit; font-size:.83rem; font-weight:750; cursor:pointer; }
    .enroll-card select { width:100%; min-height:44px; padding:10px 12px; border:1px solid #e8dfe6; border-radius:9px; background:#fff; color:#30232e; font:inherit; font-size:.9rem; }
    .enroll-card input[readonly] { background:#f8f4f7; color:#695863; }
    .enroll-card form .checkout-back { margin:12px 0 0; }
    .saved-plan-card { display:grid; grid-template-columns:36px minmax(0,1fr) auto; align-items:center; gap:10px; margin-top:14px; padding:13px; border:1px solid #d7e5da; border-radius:12px; background:#f0f9f2; color:#386549; }
    .saved-plan-icon { display:grid; place-items:center; width:36px; height:36px; border-radius:10px; background:#dcefe0; color:#386549; }
    .enroll-card form .saved-plan-card small { text-align:left; color:#567866; margin:0 0 3px; }
    .saved-plan-card span { min-width:0; }
    .saved-plan-card strong { font-size:.9rem; }
    .payment-state { margin-top:12px; padding:13px; border-radius:10px; background:#fff4df; color:#815d33; font-size:.8rem; line-height:1.5; }
    .payment-state a { color:#79546f; font-weight:700; }
    .checkout-panel { margin-top:16px; }
    .checkout-back { justify-self:start; padding:0; border:0; background:none; color:#79546f; font:inherit; font-size:.78rem; cursor:pointer; }
    .checkout-total { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:14px 16px; border-radius:13px; background:#f6edf3; color:#79546f; font-size:.85rem; }
    .checkout-total strong { font-size:1.55rem; color:#55364d; }
    .checkout-qr { display:grid; justify-items:center; gap:5px; padding:14px; background:#fff; border:1px solid #e8dfe6; border-radius:16px; }
    .checkout-qr img { width:min(100%,235px); height:auto; aspect-ratio:1; }
    .checkout-qr strong { font-size:.9rem; color:#443342; }
    .checkout-qr span { font-size:.76rem; color:#87727f; overflow-wrap:anywhere; }
    .checkout-help,.checkout-note { margin:0; font-size:.75rem; line-height:1.45; color:#817681; text-align:center; }
    .upi-open { display:flex; justify-content:center; align-items:center; gap:8px; min-height:42px; width:100%; border:1px solid #d9c4d4; border-radius:10px; background:#fff; color:#79546f; font:inherit; font-size:.8rem; font-weight:700; cursor:pointer; }
    .checkout-contact { display:flex; flex-wrap:wrap; gap:5px 13px; justify-content:center; font-size:.75rem; color:#817681; overflow-wrap:anywhere; }
    .enroll-card .receipt-upload { display:flex; align-items:center; gap:12px; padding:14px; margin:0; border:1px dashed #c099b4; border-radius:12px; background:#fcf6fa; cursor:pointer; }
    .receipt-upload i { font-size:1.35rem; color:#9a6682; }
    .receipt-upload span { display:grid; gap:4px; min-width:0; overflow-wrap:anywhere; }
    .receipt-upload small { color:#817681; font-size:.68rem; font-weight:400; }
    .enroll-card .receipt-file-input { position:absolute; width:1px; height:1px; min-height:0; padding:0; opacity:0; }
    .receipt-upload:has(+input:focus-visible) { outline:2px solid #b98aa7; outline-offset:2px; }
    .receipt-preview { max-width:100%; max-height:160px; object-fit:contain; border:1px solid #e8dfe6; border-radius:10px; justify-self:center; }
    .checkout-panel .submit-lead { margin:0; }
    .checkout-panel .form-error { margin:0; }
    .enroll-success { position:fixed; z-index:12; right:22px; bottom:22px; display:flex; align-items:center; gap:13px; max-width:440px; padding:17px 20px; border:1px solid #e8dce5; border-radius:14px; background:white; box-shadow:0 15px 45px #39223820; animation:rise-in .3s ease both; }.enroll-success>span { color:#a45d82; font-size:1.5rem; }.enroll-success strong { color:#443342; font-family:Georgia,serif; }.enroll-success p { margin:4px 0 0; color:#7e727e; font-size:.76rem; }.enroll-success button { margin-left:8px; border:0; background:transparent; color:#8f5e7d; font-size:.74rem; cursor:pointer; }
    .site-footer { display:flex; align-items:center; justify-content:space-between; gap:18px; padding:22px max(24px,calc((100% - 1160px)/2)); border-top:1px solid #eee7ec; background:#fff; }.site-footer>span { color:#938792; font-family:Georgia,serif; font-size:.78rem; }.site-footer div { display:flex; gap:18px; }
    @keyframes rise-in { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
    @keyframes fade-in { from { opacity:0; } to { opacity:1; } }
    @media (prefers-reduced-motion: no-preference) {
      .phone-card { animation: hero-phone-drift 6s ease-in-out infinite; }
      .floating-note { animation: hero-note-drift 7s ease-in-out infinite; }
      .note-top { animation-delay:-1.4s; }
      .note-bottom { animation-delay:-4s; }
    }

    @keyframes hero-phone-drift {
      0%, 100% { transform:translateY(0) rotate(2deg); }
      50% { transform:translateY(-6px) rotate(1deg); }
    }

    @keyframes hero-note-drift {
      0%, 100% { transform:translateY(0); }
      50% { transform:translateY(-4px); }
    }
    .primary-link:active,.plan-button:active,.nav-cta:active,.how-card:active { transform:scale(.975); }
    .text-link:focus-visible,.primary-link:focus-visible,.plan-button:focus-visible,.nav-cta:focus-visible { outline:3px solid #b98aa766; outline-offset:4px; }
    @media(max-width:820px) { .site-header { height:auto; min-height:72px; } nav { gap:13px; } nav>a:not(.nav-cta):not(.admin-link) { display:none; } .hero { grid-template-columns:1fr  .9fr; gap:16px; min-height:510px; }.hero-art { transform:scale(.88); }.demo-section { gap:28px; } }
    @media(max-width:620px) { .site-header { width:calc(100% - 32px); flex-wrap:wrap; padding:14px 0; }.brand { font-size:.9rem; } nav { gap:10px; } nav .admin-link { display:none; } nav .nav-cta { padding:9px 11px; font-size:.72rem; }.hero { grid-template-columns:1fr; width:calc(100% - 38px); padding:55px 0 25px; }.hero-copy { text-align:center; }.hero-copy .eyebrow { justify-content:center; }.hero-text,.hero-note { margin-right:auto; margin-left:auto; }.hero-actions { justify-content:center; gap:15px; }.hero-art { min-height:410px; transform:none; }.art-glow { width:330px; height:330px; }.phone-card { width:230px; min-height:340px; }.phone-content { min-height:294px; }.note-top { top:37px; right:-3px; }.note-bottom { bottom:36px; left:0; }.orbit-one { top:92px; left:-5px; }.orbit-two { right:-4px; bottom:95px; }.orbit-three { top:30px; right:5px; }.occasion-strip { flex-wrap:wrap; gap:11px 16px; padding:14px; font-size:.77rem; }.section { width:calc(100% - 38px); padding:72px 0; }.section-heading { margin-bottom:27px; }.how-grid,.plan-grid { grid-template-columns:1fr; }.how-card { min-height:235px; }.demo-section { grid-template-columns:1fr; gap:23px; padding:60px 19px; }.video-frame { min-height:0; }.plans-section { padding-bottom:74px; }.plan-card { padding:23px; }.contact-row { grid-template-columns:1fr; gap:0; }.enroll-card { padding:26px 21px; }.site-footer { flex-wrap:wrap; padding:20px; }.site-footer>span { order:3; width:100%; }.site-footer div { gap:12px; }.enroll-success { right:12px; bottom:12px; left:12px; } }
    @media(prefers-reduced-motion:reduce) { *,*:before,*:after { scroll-behavior:auto!important; animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; } }
  `]
})
export class LandingComponent implements OnInit, OnDestroy {
  selectedPlan: PlanId | null = null;
  enrollmentOpen = false;
  contactChecked = false;
  existingEnrollment: EnrollmentLead | null = null;
  leadName = '';
  leadEmail = '';
  leadPhone = '';
  emailError = '';
  phoneError = '';
  savingLead = false;
  formError = '';
  enrollmentSent = false;
  paymentOpen = false;
  paymentSettings: PaymentSettings = { upiId: '', payeeName: '' };
  paymentQr = '';
  paymentUri = '';
  paymentScreenshot: File | null = null;
  paymentPreview = '';
  plans: PlanConfig[] = DEFAULT_PLANS.map(plan => structuredClone(plan));
  customAnswers: Record<string, string> = {};
  readonly stepsCount = STEP_REGISTRY.length;

  constructor(private projectService: SurpriseRtdbService) {}

  ngOnInit(): void { void this.projectService.getPlans().then(plans => this.plans = plans).catch(() => undefined); }
  plan(id: PlanId): PlanConfig { return this.plans.find(item => item.id === id) || DEFAULT_PLANS.find(item => item.id === id)!; }
  get activePlan(): PlanConfig | null { return this.selectedPlan ? this.plan(this.selectedPlan) : null; }
  get planPrice(): number { return this.existingEnrollment?.price ?? this.activePlan?.price ?? 0; }

  choosePlan(plan: PlanId | null): void {
    this.resetPayment();
    this.enrollmentOpen = true;
    this.contactChecked = false;
    this.existingEnrollment = null;
    this.selectedPlan = plan;
    this.customAnswers = {};
    this.formError = '';
    this.emailError = '';
    this.phoneError = '';
    this.enrollmentSent = false;
    setTimeout(() => document.getElementById('lead-email')?.focus(), 0);
  }

  validateEmailField(): boolean {
    const email = this.leadEmail.trim();
    this.emailError = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email) && !email.includes('..')
      ? ''
      : 'Enter a valid email address, such as name@example.com.';
    return !this.emailError;
  }

  validatePhoneField(): boolean {
    const phone = this.leadPhone.trim();
    const digits = phone.replace(/\D/g, '');
    this.phoneError = /^\+?[0-9 ()-]+$/.test(phone) && digits.length >= 10 && digits.length <= 15
      ? ''
      : 'Enter a valid phone number with 10 to 15 digits.';
    return !this.phoneError;
  }

  async checkPaymentContact(): Promise<void> {
    if (this.savingLead) return;
    this.formError = '';
    const emailValid = this.validateEmailField();
    const phoneValid = this.validatePhoneField();
    if (!emailValid || !phoneValid) return;

    this.savingLead = true;
    try {
      this.existingEnrollment = await this.projectService.findEnrollmentForPayment(this.leadEmail, this.leadPhone);
      this.contactChecked = true;
      if (this.existingEnrollment) {
        this.selectedPlan = this.existingEnrollment.plan;
        this.leadName = this.existingEnrollment.name;
      }
    } catch (error) {
      this.formError = error instanceof Error ? error.message : 'Could not check your plan.';
    } finally {
      this.savingLead = false;
    }
    if (this.existingEnrollment && !this.existingEnrollment.paymentDone && !this.existingEnrollment.paymentScreenshotPath) {
      await this.openPayment();
    }
  }

  async openPayment(): Promise<void> {
    if (!this.selectedPlan || !this.contactChecked || this.paymentOpen || this.savingLead || this.existingEnrollment?.paymentDone || this.existingEnrollment?.paymentScreenshotPath) return;
    this.formError = '';
    if (!this.leadName.trim()) this.formError = 'Enter your name.';
    if (!this.existingEnrollment) {
      const missingField = this.activePlan?.fields.find(field => field.required && !this.customAnswers[field.key]?.trim());
      if (missingField) this.formError = 'Enter ' + missingField.label + '.';
    }
    if (this.formError) return;
    this.savingLead = true;
    try {
      this.paymentSettings = await this.projectService.getPaymentSettings();
      if (!this.paymentSettings.upiId || !this.paymentSettings.payeeName) throw new Error('Online payment is not configured yet. Please contact the admin.');
      const params = new URLSearchParams({
        pa: this.paymentSettings.upiId,
        pn: this.paymentSettings.payeeName,
        am: this.planPrice.toFixed(2),
        cu: 'INR',
        tn: 'Quicks Surprise ' + this.activePlan?.name
      });
      this.paymentUri = 'upi://pay?' + params.toString().replace(/\+/g, '%20');
      this.paymentQr = await QRCode.toDataURL(this.paymentUri, { width: 280, margin: 2, errorCorrectionLevel: 'M' });
      this.paymentOpen = true;
    } catch (error) {
      this.formError = error instanceof Error ? error.message : 'Could not open payment.';
    } finally {
      this.savingLead = false;
    }
  }

  openUpiApp(): void {
    if (this.paymentUri) window.location.href = this.paymentUri;
  }

  selectPaymentScreenshot(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.formError = '';
    try {
      validatePaymentScreenshot(file);
      this.clearPaymentScreenshot();
      this.paymentScreenshot = file;
      this.paymentPreview = URL.createObjectURL(file);
    } catch (error) {
      input.value = '';
      this.clearPaymentScreenshot();
      this.formError = error instanceof Error ? error.message : 'Invalid payment screenshot.';
    }
  }

  private clearPaymentScreenshot(): void {
    if (this.paymentPreview) URL.revokeObjectURL(this.paymentPreview);
    this.paymentScreenshot = null;
    this.paymentPreview = '';
  }

  private resetPayment(): void {
    this.paymentOpen = false;
    this.paymentQr = '';
    this.paymentUri = '';
    this.clearPaymentScreenshot();
  }

  backToContact(): void {
    if (this.savingLead) return;
    this.resetPayment();
    this.contactChecked = false;
    this.existingEnrollment = null;
    this.formError = '';
  }

  closeEnrollment(): void {
    if (this.savingLead) return;
    this.resetPayment();
    this.enrollmentOpen = false;
    this.contactChecked = false;
    this.existingEnrollment = null;
    this.selectedPlan = null;
  }

  ngOnDestroy(): void { this.clearPaymentScreenshot(); }

  async submitEnrollment(): Promise<void> {
    if (!this.selectedPlan || !this.paymentOpen || !this.paymentScreenshot || this.savingLead) return;
    this.savingLead = true;
    this.formError = '';
    try {
      if (this.existingEnrollment) {
        await this.projectService.submitExistingPaymentScreenshot(this.leadEmail, this.leadPhone, this.existingEnrollment.id, this.paymentScreenshot);
      } else {
        await this.projectService.createEnrollment({
          name: this.leadName.trim(),
          email: this.leadEmail.trim(),
          phone: this.leadPhone.trim(),
          plan: this.selectedPlan,
          price: this.planPrice,
          customFields: this.customAnswers,
          paymentDone: false
        }, this.paymentScreenshot);
      }
      this.resetPayment();
      this.enrollmentOpen = false;
      this.contactChecked = false;
      this.existingEnrollment = null;
      this.selectedPlan = null;
      this.enrollmentSent = true;
    } catch (error) {
      this.formError = error instanceof Error ? error.message : 'Could not submit your payment proof. Please try again.';
    } finally {
      this.savingLead = false;
    }
  }
}