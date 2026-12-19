import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavigationStart, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AdminAuthService } from '../services/admin-auth.service';
import { DEFAULT_PLANS, EnrollmentLead, PaymentSettings, PlanConfig, StepAddOnGroup, STEP_REGISTRY, SurpriseProject, SurpriseRtdbService, getEnrollmentPlanAmount, getEnrollmentAddOnRevenue, getEnrollmentTotalPaid, isValidPlanReceivedAmount, getPlanStepLimit } from '../services/birthday-project.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <main class="dashboard">
      <header class="topbar">
        <div class="admin-brand"><span class="admin-mark" aria-hidden="true"><i class="fa-solid fa-gift"></i></span><div><span class="eyebrow">QUICKS-SURPRISE</span><h1>Admin dashboard</h1></div></div>
        <div class="header-actions">
          <button type="button" class="new-surprise" (click)="createSurprise()"><i class="fa-solid fa-plus" aria-hidden="true"></i> Manual Setup Surprise</button>
          <button type="button" class="signout" (click)="logout()">Sign out</button>
        </div>
      </header>
      <p class="notice error" role="alert" *ngIf="errorMessage">{{ errorMessage }}</p>
      <section class="analytics" aria-label="Admin analytics overview">
        <div class="analytics-heading"><div><span class="eyebrow">OVERVIEW</span><h2>Performance at a glance</h2></div><span class="analytics-updated">Live totals from your records</span></div>
        <div class="kpi-grid">
          <article class="kpi-card"><span class="kpi-icon rose"><i class="fa-solid fa-gift" aria-hidden="true"></i></span><span class="kpi-label">Surprises created</span><strong>{{ projects.length }}</strong><small>All saved surprise projects</small></article>
          <article class="kpi-card"><span class="kpi-icon lilac"><i class="fa-solid fa-users" aria-hidden="true"></i></span><span class="kpi-label">Plan requests</span><strong>{{ enrollments.length }}</strong><small>{{ paidEnrollments }} payment-approved</small></article>
          <article class="kpi-card"><span class="kpi-icon green"><i class="fa-solid fa-indian-rupee-sign" aria-hidden="true"></i></span><span class="kpi-label">Payments collected</span><strong>₹{{ paidRevenue | number:'1.0-2' }}</strong><small>Actual amounts received, including paid add-ons</small></article>
          <article class="kpi-card"><span class="kpi-icon amber"><i class="fa-solid fa-hourglass-half" aria-hidden="true"></i></span><span class="kpi-label">Awaiting payment</span><strong>{{ pendingPayments }}</strong><small>{{ paymentRate }}% of requests approved</small></article>
        </div>
        <div class="plan-breakdown">
          <div class="breakdown-title"><strong>Plan request mix</strong><span>{{ enrollments.length }} total</span></div>
          <div class="plan-mix" *ngFor="let plan of plans">
            <div><span>{{ plan.name }}</span><strong>{{ planRequestCount(plan.id) }}</strong></div>
            <div class="mix-track"><span [style.width.%]="planRequestShare(plan.id)"></span></div>
          </div>
        </div>
      </section>
      <details class="dashboard-accordion name-requests-section">
        <summary class="dashboard-summary"><span><small class="eyebrow">NAME CHANGE REQUESTS</small><strong>Recipient name approvals</strong></span><span class="accordion-meta"><span class="pending-count" [class.has-pending]="pendingNameRequests.length">{{ pendingNameRequests.length }} pending</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></span></summary>
        <div class="accordion-body">
          <p class="empty" *ngIf="!pendingNameRequests.length">No pending name change requests.</p>
          <article class="project-card name-approval-card" *ngFor="let project of pendingNameRequests"><span class="approval-icon" aria-hidden="true"><i class="fa-solid fa-pen-to-square"></i></span>
            <div class="project-info"><h2>{{ project.name }} → {{ project.recipientNameRequest?.requestedName }}</h2><p>ID {{ project.uniqueId }}</p></div>
            <button type="button" class="name-edit-button approve-name" [disabled]="savingRecipientName" (click)="saveRecipientName(project, true)">Approve name change</button>
          </article>
        </div>
      </details>
      <p class="notice" *ngIf="recipientNameMessage" role="status">{{ recipientNameMessage }}</p>
      <details class="browse-panel dashboard-accordion" aria-label="Browse surprises">
        <summary class="browse-summary dashboard-summary"><span><small class="eyebrow">PROJECTS</small><strong>Surprise setups</strong></span><span class="browse-summary-meta accordion-meta">{{ projects.length }} surprises <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></span></summary>
        <div class="browse-content accordion-body">
        <div class="toolbar" aria-label="Search surprises">
          <span class="result-count" *ngIf="!loading">Showing {{ filteredProjects.length ? (currentPage - 1) * pageSize + 1 : 0 }}–{{ projectRangeEnd }} of {{ filteredProjects.length }}</span>
          <div class="project-tools">
          <div class="search-box">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input type="search" placeholder="Search by name, age, or unique ID" aria-label="Search by name, age, or unique ID"
              [(ngModel)]="searchTerm" (ngModelChange)="onSearchChange()" />
            <button *ngIf="searchTerm" type="button" class="clear-search" (click)="searchTerm = ''; onSearchChange()" aria-label="Clear search">×</button>
          </div>
          <label class="request-filter"><select [(ngModel)]="projectTypeFilter" (ngModelChange)="onSearchChange()" aria-label="Filter projects by request type"><option value="all">All requests</option><option value="website">Website requests</option><option value="manual">Manual requests</option></select></label>
          </div>
        </div>
        <p class="project-status-message" [class.status-error]="projectStatusError" *ngIf="projectStatusMessage" role="status">{{ projectStatusMessage }}</p>
        <div class="project-list" aria-label="Surprise projects">
        <article class="project-card" [class.project-inactive]="project.active === false" *ngFor="let project of pagedProjects; let i = index" [style.animationDelay.ms]="i * 45">
          <div class="project-avatar">{{ project.name.slice(0, 1).toUpperCase() }}</div>
          <div class="project-info">
            <h2>{{ project.name }}</h2>
            <div class="project-management">
              <button type="button" class="project-status-switch" [class.is-inactive]="project.active === false"
                role="switch" [attr.aria-checked]="project.active !== false" [attr.aria-label]="'Surprise link status for ' + project.name"
                [disabled]="savingProjectStatus.has(project.uniqueId)" (click)="toggleProjectStatus(project)">
                <span class="project-switch-track" aria-hidden="true"><span></span></span>
                <span>{{ savingProjectStatus.has(project.uniqueId) ? 'Saving...' : project.active === false ? 'Inactive' : 'Active' }}</span>
              </button>
            <button type="button" class="name-edit-button edit-name-link" (click)="editRecipientName(project)"><i class="fa-solid fa-pen" aria-hidden="true"></i> Edit name</button>
            </div>
            <div class="name-edit-panel" *ngIf="editingRecipientId === project.uniqueId">
              <input [(ngModel)]="recipientNameDraft" aria-label="New recipient name" placeholder="New recipient name" />
              <button type="button" class="name-edit-button" [disabled]="savingRecipientName || !recipientNameDraft.trim()" (click)="saveRecipientName(project)">Save name</button>
              <button type="button" class="name-edit-button" (click)="editingRecipientId = null">Cancel</button>
            </div>
            <p><span *ngIf="project.age">Age {{ project.age }} · </span><span *ngIf="project.planId">{{ planFor(project.planId).name }} · </span>ID {{ project.uniqueId }}</p>
            <div class="project-contact-detail"><span class="contact-label">Email</span><span class="contact-value">{{ projectEmail(project) || 'Not provided' }}</span><span class="contact-label">Phone</span><span class="contact-value">{{ projectPhone(project) || 'Not provided' }}</span></div>
            <small class="project-source-detail" *ngIf="project.isManual && project.planId">Manual setup · {{ planFor(project.planId).name }} · ₹{{ planFor(project.planId).price }}</small>
            <small class="project-updated">Updated {{ project.updatedAt | date:'medium' }}</small>
          </div>
          <div class="actions">
            <a [routerLink]="['/forms', project.uniqueId]">Configure steps</a>
            <a *ngIf="project.active !== false" class="launch" [routerLink]="['/launch', project.uniqueId]" target="_blank" rel="noopener noreferrer">Open launch ↗</a>
            <span class="launch-disabled" *ngIf="project.active === false"><i class="fa-solid fa-lock" aria-hidden="true"></i> Launch disabled</span>
          </div>
        </article>
        <div class="empty" *ngIf="!loading && filteredProjects.length === 0">{{ searchTerm || projectTypeFilter !== 'all' ? 'No surprises match these filters.' : 'No surprise projects found.' }}</div>
        <div class="empty" *ngIf="loading">Loading surprises…</div>
        </div>
      <nav class="pagination" aria-label="Project pages" *ngIf="pageCount > 1">
        <button type="button" (click)="changePage(currentPage - 1)" [disabled]="currentPage === 1" aria-label="Previous page">←</button>
        <span>Page {{ currentPage }} of {{ pageCount }}</span>
        <button type="button" (click)="changePage(currentPage + 1)" [disabled]="currentPage === pageCount" aria-label="Next page">→</button>
      </nav>
        </div>
      </details>
      <details class="dashboard-accordion leads-section">
        <summary class="dashboard-summary"><span><small class="eyebrow">PLAN REQUESTS</small><strong>People to follow up with</strong></span><span class="accordion-meta">{{ enrollments.length }} requests<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></span></summary>
        <div class="accordion-body">
        <div class="leads-heading"><span class="lead-count">Showing {{ filteredEnrollments.length ? (leadPage - 1) * leadPageSize + 1 : 0 }}–{{ leadRangeEnd }} of {{ filteredEnrollments.length }}</span><div class="lead-tools"><input type="search" [(ngModel)]="leadSearch" (ngModelChange)="onLeadFilterChange()" placeholder="Search name, email, phone" aria-label="Search plan requests"/><select [(ngModel)]="leadSourceFilter" (ngModelChange)="onLeadFilterChange()" aria-label="Filter request type"><option value="all">All requests</option><option value="website">Website requests</option><option value="manual">Manual requests</option><option value="addons">Step add-ons</option></select><select [(ngModel)]="leadPlanFilter" (ngModelChange)="onLeadFilterChange()" aria-label="Filter plan"><option value="all">All plans</option><option *ngFor="let plan of plans" [value]="plan.id">{{ plan.name }}</option></select><select [(ngModel)]="leadPaymentFilter" (ngModelChange)="onLeadFilterChange()" aria-label="Filter payment status"><option value="all">All payments</option><option value="paid">Paid</option><option value="pending">Pending</option></select></div></div>
        <p class="step-addon-message" [class.error]="stepAddonError" *ngIf="stepAddonMessage" role="status">{{ stepAddonMessage }}</p>
        <p class="step-addon-message" [class.error]="paymentActionError" *ngIf="paymentActionMessage" role="status">{{ paymentActionMessage }}</p>
        <article class="lead-card" *ngFor="let lead of pagedEnrollments; let i = index" [style.animationDelay.ms]="i * 55">
          <div class="lead-avatar">{{ lead.name.slice(0, 1).toUpperCase() }}</div>
          <div class="lead-info"><h3>{{ lead.name }}</h3><p><a [href]="'mailto:' + lead.email">{{ lead.email }}</a><span>·</span><a [href]="'tel:' + lead.phone">{{ lead.phone }}</a></p></div>
          <div class="lead-plan"><strong>{{ planFor(lead.plan).name }}</strong><span>Plan price: ₹{{ lead.price | number:'1.0-2' }} · {{ planFor(lead.plan).duration }}</span><small *ngFor="let answer of customFieldEntries(lead)">{{ answer[0] }}: {{ answer[1] }}</small><small class="lead-total" *ngIf="lead.paymentDone || stepAddOnTotal(lead)">Total collected: ₹{{ totalPaid(lead) | number:'1.0-2' }}</small></div>
          <button *ngIf="stepAddOnEntries(lead).length" type="button" class="extra-steps-button" (click)="openStepAddOnDialog(lead)"><i class="fa-solid fa-layer-group" aria-hidden="true"></i> Extra steps <span>{{ stepAddOnEntries(lead).length }}</span></button>
                    <div class="lead-payment-controls">
            <button type="button" class="receipt-view-button" *ngIf="lead.paymentScreenshotPath" (click)="viewPaymentScreenshot(lead)"><i class="fa-solid fa-image" aria-hidden="true"></i> View payment screenshot</button>
            <label class="payment-amount-label" [for]="'received-' + lead.id">Amount received (₹)</label>
            <div class="payment-amount-row">
              <input [id]="'received-' + lead.id" type="number" min="0" step="0.01" inputmode="decimal"
                [ngModel]="paymentAmountInput(lead)" (ngModelChange)="paymentDrafts[lead.id] = $event"
                [disabled]="savingPayments.has(lead.id)" [attr.aria-label]="'Amount received from ' + lead.name" />
              <button type="button" class="payment-amount-save" (click)="savePaymentAmount(lead)"
                [disabled]="savingPayments.has(lead.id) || !isPaymentAmountValid(lead)">
                {{ savingPayments.has(lead.id) ? 'Saving...' : 'Save' }}
              </button>
            </div>
            <button type="button" class="payment-toggle" [class.paid]="lead.paymentDone"
              [disabled]="savingPayments.has(lead.id)" [title]="lead.paymentDone ? 'Mark payment pending' : 'Approve payment'"
              (click)="togglePayment(lead)">
              {{ lead.paymentDone ? (planReceivedAmount(lead) === 0 ? 'Complimentary access' : 'Payment received') : 'Mark paid' }}
            </button>
          </div>
          <time>{{ lead.submittedAt | date:'mediumDate' }}</time>
        </article>
        <div class="empty" *ngIf="!loading && filteredEnrollments.length === 0">{{ enrollments.length ? 'No requests match these filters.' : 'No plan requests yet.' }}</div>
        <nav class="pagination" aria-label="Plan request pages" *ngIf="leadPageCount > 1"><button type="button" (click)="changeLeadPage(leadPage - 1)" [disabled]="leadPage === 1" aria-label="Previous requests page">←</button><span>Page {{ leadPage }} of {{ leadPageCount }}</span><button type="button" (click)="changeLeadPage(leadPage + 1)" [disabled]="leadPage === leadPageCount" aria-label="Next requests page">→</button></nav>
        </div>
      </details>
      <details class="dashboard-accordion payment-settings">
        <summary class="dashboard-summary"><span><small class="eyebrow">PAYMENT SETTINGS</small><strong>UPI payment QR</strong></span><span class="accordion-meta">{{ paymentSettings.upiId ? 'Configured' : 'Setup required' }}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></span></summary>
        <div class="accordion-body">
          <form class="payment-settings-form" (ngSubmit)="savePaymentSettings()">
            <label>UPI ID<input name="upiId" type="text" [(ngModel)]="paymentSettings.upiId" placeholder="yourname@bank" required /></label>
            <label>Payee name<input name="payeeName" type="text" [(ngModel)]="paymentSettings.payeeName" placeholder="Name shown in UPI apps" required /></label>
            <button type="submit" class="new-surprise" [disabled]="savingPaymentSettings">{{ savingPaymentSettings ? 'Saving...' : 'Save UPI details' }}</button>
          </form>
          <p class="payment-setting-note">Both plans use this UPI account and generate a QR with the selected plan price.</p>
          <p class="notice" role="status" *ngIf="paymentSettingsMessage">{{ paymentSettingsMessage }}</p>
        </div>
      </details>
      <details class="dashboard-accordion plan-settings">
        <summary class="dashboard-summary"><span><small class="eyebrow">CONFIGURATION</small><strong>Plans & enrollment fields</strong></span><span class="accordion-meta">{{ plans.length }} plans<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></span></summary>
        <div class="accordion-body">
        <div class="leads-heading"><span class="lead-count">Manage public plan details and enrollment fields</span><button type="button" class="new-surprise" (click)="savePlanSettings()" [disabled]="savingPlans">{{ savingPlans ? 'Saving…' : 'Save plans' }}</button></div>
        <details class="plan-accordion" *ngFor="let plan of plans">
          <summary><span>{{ plan.name }}</span><small>₹{{ plan.price }} · {{ plan.duration }} · {{ plan.id === 'pro-premium' ? 'All ' + plan.maxSteps + ' steps' : plan.maxSteps + ' selectable steps + vault' }}</small></summary>
          <div class="plan-editor">
            <div class="plan-fields"><label>Plan name<input [(ngModel)]="plan.name" /></label><label>Price (₹)<input type="number" min="0" [(ngModel)]="plan.price" /></label><label>Duration<input [(ngModel)]="plan.duration" /></label><label>{{ plan.id === 'premium' ? 'Selectable steps (plus vault)' : 'Included steps' }}<input type="number" min="1" [max]="plan.id === 'pro-premium' ? maxAvailableSteps : maxAvailableSteps - 1" [readOnly]="plan.id === 'pro-premium'" [(ngModel)]="plan.maxSteps" /></label><label class="wide">Description<input [(ngModel)]="plan.description" /></label></div>
            <div class="custom-config"><strong>Extra enrollment fields</strong><div class="field-config" *ngFor="let field of plan.fields"><input [(ngModel)]="field.label" placeholder="Field label e.g. Relation"/><select [(ngModel)]="field.type"><option value="text">Text</option><option value="email">Email</option><option value="tel">Phone</option><option value="number">Number</option></select><label class="required-check"><input type="checkbox" [(ngModel)]="field.required"/> Required</label><button type="button" (click)="removeField(plan, field.key)">Remove</button></div><button type="button" class="add-field" (click)="addField(plan)">+ Add enrollment field</button></div>
          </div>
        </details>
        <p class="notice" *ngIf="planMessage">{{ planMessage }}</p>
        </div>
      </details>
        <div class="addon-modal-backdrop" *ngIf="receiptLead" (click)="closePaymentScreenshot()">
          <section class="addon-modal receipt-modal" role="dialog" aria-modal="true" aria-labelledby="receipt-modal-title" (click)="$event.stopPropagation()">
            <button type="button" class="addon-modal-close" (click)="closePaymentScreenshot()" aria-label="Close payment screenshot">×</button>
            <span class="addon-modal-kicker">PAYMENT PROOF</span>
            <h2 id="receipt-modal-title">{{ receiptLead.name }}</h2>
            <p class="addon-modal-email">{{ receiptLead.email }} · {{ receiptLead.phone }}</p>
            <p class="receipt-plan">{{ planFor(receiptLead.plan).name }} · ₹{{ receiptLead.price | number:'1.0-2' }}</p>
            <p *ngIf="receiptLoading" role="status">Loading payment screenshot...</p>
            <p *ngIf="receiptError" class="notice error" role="alert">{{ receiptError }}</p>
            <img *ngIf="receiptImageUrl" [src]="receiptImageUrl" alt="Customer payment screenshot" />
          </section>
        </div>
        <div class="addon-modal-backdrop" *ngIf="selectedAddOnLead" (click)="closeStepAddOnDialog()" role="presentation">
          <section class="addon-modal" role="dialog" aria-modal="true" aria-labelledby="addon-dialog-title" (click)="$event.stopPropagation()">
            <button type="button" class="addon-modal-close" (click)="closeStepAddOnDialog()" aria-label="Close extra step requests">×</button>
            <span class="addon-modal-kicker">STEP ADD-ON REQUEST</span>
            <h2 id="addon-dialog-title">Extra steps for {{ selectedAddOnLead.name }}</h2>
            <p class="addon-modal-email">{{ selectedAddOnLead.email }} · {{ planFor(selectedAddOnLead.plan).name }}</p>
            <article class="addon-request-card" *ngFor="let addOn of stepAddOnEntries(selectedAddOnLead); trackBy: trackAddOnGroup">
              <div class="addon-request-heading"><span><strong>{{ addOn.stepIds.length }} additional {{ addOn.stepIds.length === 1 ? 'step' : 'steps' }}</strong><small>₹50 per step</small></span><strong class="addon-request-price">Quoted ₹{{ addOn.amount | number:'1.0-2' }}</strong></div>
              <p class="addon-request-steps">{{ stepAddOnTitle(addOn) }}</p>
              <div class="addon-payment-editor">
                <label [for]="'addon-amount-' + addOn.id">Amount received for these steps (₹)</label>
                <div class="payment-amount-row">
                  <input [id]="'addon-amount-' + addOn.id" type="number" min="0" step="0.01" inputmode="decimal"
                    [ngModel]="addOnPaymentAmount(selectedAddOnLead, addOn)"
                    (ngModelChange)="addOnPaymentDrafts[addOnPaymentKey(selectedAddOnLead, addOn)] = $event"
                    [disabled]="savingAddOnPayments.has(addOnPaymentKey(selectedAddOnLead, addOn))"
                    aria-label="Amount received for extra steps" />
                  <button type="button" class="payment-amount-save" (click)="markStepAddOnPaid(selectedAddOnLead, addOn)"
                    [disabled]="savingAddOnPayments.has(addOnPaymentKey(selectedAddOnLead, addOn)) || !isAddOnPaymentAmountValid(selectedAddOnLead, addOn)">
                    {{ savingAddOnPayments.has(addOnPaymentKey(selectedAddOnLead, addOn)) ? 'Saving...' : (addOn.status === 'paid' ? 'Save amount' : 'Save & unlock') }}
                  </button>
                </div>
                <small *ngIf="addOn.status === 'paid'">Collected ₹{{ (addOn.receivedAmount ?? addOn.amount) | number:'1.0-2' }}</small>
              </div>
              <div class="addon-request-footer">
                <span class="addon-status" [class.is-paid]="addOn.status === 'paid'">
                  {{ addOn.status === 'paid' ? ((addOn.receivedAmount ?? addOn.amount) === 0 ? 'Complimentary access · steps unlocked' : 'Payment received · steps unlocked') : 'Payment pending' }}
                </span>
                <div class="addon-actions">
                  <button *ngIf="addOn.status === 'pending'" type="button" class="addon-secondary"
                    [disabled]="savingAddOnPayments.has(addOnPaymentKey(selectedAddOnLead, addOn))"
                    (click)="cancelStepAddOn(selectedAddOnLead, addOn)">Cancel request &amp; release steps</button>
                  <button *ngIf="addOn.status === 'paid'" type="button" class="addon-secondary"
                    [disabled]="savingAddOnPayments.has(addOnPaymentKey(selectedAddOnLead, addOn))"
                    (click)="undoStepAddOnPayment(selectedAddOnLead, addOn)">Undo payment &amp; return steps</button>
                </div>
              </div>
            </article>
            <p class="addon-empty" *ngIf="!stepAddOnEntries(selectedAddOnLead).length">This request was cancelled. The extra steps are released and available for a new selection.</p>
            <p class="step-addon-message addon-payment-message" [class.error]="stepAddonError" *ngIf="stepAddonMessage" role="status">{{ stepAddonMessage }}</p>
            <footer class="addon-modal-total"><span>Total received</span><strong>₹{{ totalPaid(selectedAddOnLead) | number:'1.0-2' }}</strong></footer>
          </section>
        </div>
    </main>
  `,
  styles: [`
    .dashboard { min-height:100vh; padding:36px 20px; background:radial-gradient(ellipse at 12% 0%,#fff 0,#faf5f8 38%,#f1eaf0 100%); color:#291b28; }
    .topbar,.browse-panel,.analytics { width:min(100%,1200px); margin-left:auto; margin-right:auto; }
    .topbar { display:flex; justify-content:space-between; align-items:center; gap:16px; margin-bottom:23px; }
    .header-actions { display:flex; align-items:center; gap:9px; }
    .eyebrow { color:#8f3c66; font-size:.7rem; font-weight:800; letter-spacing:.14em; }
    h1 { margin:5px 0 0; font-size:1.8rem; letter-spacing:-.04em; }
    .signout { padding:9px 14px; border:1px solid #e4d7e0; border-radius:10px; background:white; color:#633d56; font-weight:700; cursor:pointer; }
    .new-surprise { display:inline-flex; align-items:center; gap:8px; padding:10px 14px; border:0; border-radius:10px; background:linear-gradient(135deg,#985074,#71304f); color:white; font-weight:700; box-shadow:0 6px 16px #71304f24; cursor:pointer; transition:transform .18s ease,box-shadow .18s ease; }
    .new-surprise:hover { transform:translateY(-1px); box-shadow:0 9px 20px #71304f30; }
    .browse-panel { box-sizing:border-box; padding:0; border:1px solid #e8dce5; border-radius:20px; background:linear-gradient(140deg,#fff,#fbf7fa); box-shadow:0 14px 36px #39223810,0 2px 6px #39223807; animation:control-in .45s cubic-bezier(.2,.75,.25,1) both; overflow:hidden; }
    .browse-summary { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:17px 20px; cursor:pointer; list-style:none; }.browse-summary::-webkit-details-marker { display:none; }.browse-summary>span:first-child { display:grid; gap:4px; }.browse-summary small { color:#9a6682; font-size:.66rem; font-weight:850; letter-spacing:.13em; }.browse-summary strong { color:#392c38; font:500 1.15rem Georgia,serif; }.browse-summary-meta { display:flex; align-items:center; gap:12px; color:#776873; font-size:.78rem; font-weight:700; }.browse-summary-meta i { display:grid; place-items:center; width:28px; height:28px; border-radius:50%; background:#f7eaf1; color:#8f3c66; font-size:.68rem; transition:transform .2s ease; }.browse-panel[open] .browse-summary-meta i { transform:rotate(180deg); }.browse-content { padding:14px; border-top:1px solid #f0e7ed; }
    .toolbar { display:flex; align-items:center; justify-content:space-between; gap:16px; min-width:0; }
    .project-tools { display:flex; align-items:center; gap:10px; min-width:0; }
    .request-filter { display:block; flex:0 0 160px; min-width:0; }.request-filter select { width:100%; min-width:0; min-height:46px; padding:0 30px 0 12px; border:1px solid #e6dce4; border-radius:11px; background:#fff; color:#594957; font:inherit; font-size:.78rem; font-weight:600; cursor:pointer; }
    .search-box { display:flex; align-items:center; gap:10px; flex:0 1 270px; width:270px; min-width:190px; min-height:46px; padding:0 14px; border:1px solid #e6dce4; border-radius:12px; background:#fff; color:#8f3c66; box-shadow:inset 0 1px 2px #39223808; transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease; }
    .search-box:focus-within { transform:translateY(-1px); border-color:#bd8ba7; box-shadow:0 0 0 4px #8f3c6610,0 8px 24px #3922380d; }
    .search-box input { flex:1; min-width:0; border:0; outline:0; background:transparent; color:#291b28; font:inherit; font-size:.88rem; }
    .clear-search { width:27px; height:27px; border:0; border-radius:8px; background:#f6edf2; color:#71304f; font-size:1.15rem; cursor:pointer; }
    .result-count { color:#776873; font-size:.8rem; font-weight:650; white-space:nowrap; }
    .project-list { display:grid; gap:12px; margin-top:12px; }
    .project-list .project-card { margin-bottom:0; }
    .project-card { display:flex; align-items:center; gap:12px; padding:13px; border:1px solid #e8dce5; border-radius:14px; background:#fff; box-shadow:0 5px 16px #39223808; animation:card-in .3s ease both; transition:border-color .18s ease,box-shadow .18s ease; }
    .project-card:hover { border-color:#e8dce5; box-shadow:0 8px 20px #3922380c; }
    .project-avatar { display:grid; place-items:center; width:38px; height:38px; flex:none; border-radius:12px; background:#f7eaf1; color:#8f3c66; font-size:.95rem; font-weight:800; }
    .project-info { min-width:0; flex:1; }
    .project-info h2 { overflow:hidden; margin:0 0 4px; color:#392c38; font-size:.88rem; text-overflow:ellipsis; white-space:nowrap; }
    .project-info p,.project-info small { margin:0; color:#776873; font-size:.78rem; }
    .project-info p,.project-info .project-source-detail { display:none; }.project-info .project-contact-detail { display:grid; grid-template-columns:max-content minmax(0,1fr) max-content minmax(0,1fr); align-items:baseline; gap:4px 8px; margin-top:5px; color:#776873; font-size:.75rem; line-height:1.45; }.contact-label { color:#968994; font-size:.68rem; font-weight:750; }.contact-value { min-width:0; overflow-wrap:anywhere; }.project-info .project-updated { display:block; margin-top:4px; color:#928591; font-size:.72rem; line-height:1.4; }
    .project-info p span { margin:0 5px; }
    .name-edit-button { padding:8px 11px; border:1px solid #d5adbf; border-radius:9px; background:#fff5f9; color:#71304f; font-weight:700; cursor:pointer; }
    .name-edit-panel { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
    .name-edit-panel input { min-width:0; max-width:100%; padding:8px; border:1px solid #d5adbf; border-radius:8px; }
    .actions { display:flex; gap:8px; flex-wrap:wrap; }
    .actions a { padding:8px 11px; border:1px solid #e7d9e2; border-radius:9px; color:#71304f; font-size:.78rem; font-weight:700; text-decoration:none; transition:transform .18s ease,background .18s ease,box-shadow .18s ease; }
    .actions a:hover { transform:translateY(-1px); background:#f8eff4; box-shadow:0 4px 10px #39223810; }
    .actions .launch { border-color:#8f3c66; background:linear-gradient(135deg,#985074,#71304f); color:white; box-shadow:0 5px 12px #71304f20; }
    .actions .launch:hover { background:linear-gradient(135deg,#a35c80,#7a3858); }
    .empty { padding:28px; border:1px dashed #d9c9d5; border-radius:14px; color:#776873; text-align:center; }
    .notice.error { width:min(100%,920px); margin:0 auto 14px; color:#a1284c; }
    .analytics { margin-bottom:22px; animation:control-in .4s ease both; }.analytics-heading { display:flex; align-items:end; justify-content:space-between; gap:12px; margin-bottom:12px; }.analytics-heading h2 { margin:5px 0 0; color:#392c38; font-family:Georgia,serif; font-size:1.3rem; }.analytics-updated { color:#887c87; font-size:.72rem; }.kpi-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; }.kpi-card { display:grid; grid-template-columns:38px 1fr; align-items:center; gap:3px 10px; min-height:100px; padding:14px; border:1px solid #eadfe7; border-radius:16px; background:linear-gradient(145deg,#fff,#fdfafd); box-shadow:0 8px 20px #3922380b; transition:transform .2s ease,box-shadow .2s ease; }.kpi-card:hover { transform:translateY(-2px); box-shadow:0 13px 27px #39223812; }.kpi-icon { grid-row:span 3; display:grid; place-items:center; width:38px; height:38px; border-radius:12px; }.kpi-icon.rose { background:#f9e7ef; color:#9c4a70; }.kpi-icon.lilac { background:#eee9f8; color:#735d9b; }.kpi-icon.green { background:#e6f3eb; color:#43815d; }.kpi-icon.amber { background:#fbf0db; color:#9e762d; }.kpi-label { color:#827580; font-size:.7rem; font-weight:650; }.kpi-card strong { color:#332431; font-size:1.35rem; line-height:1.1; }.kpi-card small { color:#988d97; font-size:.66rem; }.plan-breakdown { margin-top:12px; padding:14px 17px; border:1px solid #eadfe7; border-radius:15px; background:#fff; box-shadow:0 5px 16px #39223808; }.breakdown-title,.plan-mix>div:first-child { display:flex; justify-content:space-between; gap:12px; }.breakdown-title { margin-bottom:10px; color:#554451; font-size:.77rem; }.breakdown-title span { color:#938792; font-size:.7rem; }.plan-mix { display:grid; gap:5px; margin-top:9px; color:#756775; font-size:.71rem; }.plan-mix strong { color:#483843; }.mix-track { height:6px; overflow:hidden; border-radius:99px; background:#f3edf1; }.mix-track span { display:block; height:100%; border-radius:inherit; background:linear-gradient(90deg,#c47a9b,#83506f); transition:width .35s ease; }
    .pagination { display:flex; justify-content:center; align-items:center; gap:14px; margin:13px auto 0; color:#776873; font-size:.82rem; }
    .pagination button { display:grid; place-items:center; width:34px; height:34px; border:1px solid #e4d7e0; border-radius:10px; background:#fff; color:#71304f; cursor:pointer; }
    .pagination button:disabled { opacity:.42; cursor:default; }
    .leads-section,.plan-settings { width:min(100%,1200px); margin:16px auto 0; }
    .dashboard-accordion { box-sizing:border-box; border:1px solid #e8dce5; border-radius:20px; background:linear-gradient(140deg,#fff,#fbf7fa); box-shadow:0 10px 28px #3922380b; overflow:hidden; animation:control-in .4s ease both; transition:border-color .2s ease,box-shadow .22s ease,transform .22s ease; }.dashboard-accordion:hover { border-color:#dfc7d7; box-shadow:0 15px 34px #39223812; }.dashboard-summary { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:17px 20px; cursor:pointer; list-style:none; transition:background .18s ease; }.dashboard-summary:hover { background:#fdf9fc; }.dashboard-summary::-webkit-details-marker { display:none; }.dashboard-summary>span:first-child { display:grid; gap:4px; }.dashboard-summary strong { color:#392c38; font:500 1.15rem Georgia,serif; }.accordion-meta { display:flex; align-items:center; gap:12px; color:#776873; font-size:.78rem; font-weight:700; white-space:nowrap; }.accordion-meta i { display:grid; place-items:center; width:28px; height:28px; border-radius:50%; background:#f7eaf1; color:#8f3c66; font-size:.68rem; transition:transform .25s cubic-bezier(.2,.8,.2,1),background .2s ease; }.dashboard-accordion[open]>.dashboard-summary .accordion-meta i { transform:rotate(180deg); background:#f0dfeb; }.accordion-body { padding:14px; border-top:1px solid #f0e7ed; animation:content-in .3s ease both; }
    .leads-heading { display:flex; align-items:end; justify-content:space-between; gap:12px; margin-bottom:12px; }
    .lead-tools { display:flex; align-items:center; gap:8px; }.lead-tools input,.lead-tools select { min-width:0; min-height:40px; padding:9px 11px; border:1px solid #e4d7e0; border-radius:9px; background:#fff; color:#594957; font:inherit; font-size:.72rem; }.lead-tools input { width:190px; }.lead-tools select { cursor:pointer; }.lead-tools select:last-of-type { min-width:125px; }
    .leads-heading h2 { margin:5px 0 0; color:#392c38; font-family:Georgia,serif; font-size:1.35rem; }
    .lead-count { color:#776873; font-size:.78rem; }
    .lead-card { display:grid; grid-template-columns:38px minmax(180px,1.25fr) minmax(135px,.75fr) auto auto; align-items:center; gap:12px; margin-bottom:9px; padding:15px; border:1px solid #e8dce5; border-radius:14px; background:#fff; box-shadow:0 5px 16px #39223808; animation:card-in .38s cubic-bezier(.2,.75,.25,1) both; transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease; }
    .lead-card:hover,.project-card:hover { transform:translateY(-2px); border-color:#d9bfd0; box-shadow:0 12px 24px #39223812; }
    .lead-avatar { display:grid; place-items:center; width:38px; height:38px; flex:none; border-radius:12px; background:#f7eaf1; color:#8f3c66; font-weight:800; }
    .lead-info { min-width:0; flex:1; }
    .lead-info h3 { margin:0 0 4px; color:#392c38; font-size:.88rem; }
    .lead-info p { display:flex; flex-wrap:wrap; gap:8px; margin:0; color:#776873; font-size:.74rem; }
    .lead-info a { color:#71516a; text-decoration:none; }
    .lead-info a:hover { text-decoration:underline; }
    .source-badge { padding:4px 7px; border-radius:99px; background:#f2edf0; color:#776873; font-size:.64rem; font-weight:750; white-space:nowrap; }.source-badge.manual { background:#f8eaf1; color:#8f3c66; }
    .lead-plan { display:grid; gap:3px; min-width:0; color:#6c4b64; font-size:.76rem; }.lead-plan .lead-total { margin-top:3px; color:#8c315f; font-weight:800; }
    .lead-plan span,.lead-card time { color:#887c87; font-size:.7rem; }
    .lead-plan small { color:#776873; font-size:.68rem; }.payment-toggle { padding:8px 11px; border:1px solid #e5bfd0; border-radius:9px; background:#fff7fa; color:#8f3c66; font-size:.72rem; font-weight:750; cursor:pointer; }.payment-toggle.paid { border-color:#bfdccf; background:#f0faf4; color:#28764c; }
    .step-addon-list { display:grid; grid-column:2 / -1; gap:8px; min-width:0; }.step-addon-row { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; min-width:0; padding:10px 13px; border:1px solid #ead5e4; border-radius:12px; background:linear-gradient(110deg,#fff7fb,#f8f2ff); box-shadow:inset 0 1px #fff; }.step-addon-row>span { display:grid; gap:4px; min-width:0; color:#59384f; font-size:.76rem; }.step-addon-row>span strong { overflow-wrap:anywhere; line-height:1.4; }.step-addon-row>span small { color:#8c7888; font-size:.7rem; }.step-addon-row button { min-height:36px; flex:none; padding:7px 12px; border:0; border-radius:9px; background:linear-gradient(135deg,#a34c78,#773254); color:#fff; font-size:.7rem; font-weight:750; box-shadow:0 4px 10px #71304f22; cursor:pointer; transition:transform .18s ease,box-shadow .18s ease; }.step-addon-row button:hover { transform:translateY(-1px); box-shadow:0 7px 14px #71304f30; }.step-addon-row em { flex:none; padding:7px 10px; border:1px solid #c9e5d6; border-radius:9px; background:#f0faf4; color:#28764c; font-size:.7rem; font-style:normal; font-weight:750; }.step-addon-message { margin:0 0 10px; color:#28764c; font-size:.78rem; font-weight:700; }.step-addon-message.error { color:#a1284c; }
    @media(max-width:760px) { .lead-card { grid-template-columns:38px minmax(0,1fr) auto; }.lead-info { grid-column:2; }.lead-plan { grid-column:2; }.payment-toggle { grid-column:2; justify-self:start; }.lead-card time { grid-column:2; margin:0; } }
    @media(max-width:480px) { .lead-card { grid-template-columns:38px minmax(0,1fr); gap:10px; }.lead-info { grid-column:1 / -1; padding-left:48px; }.lead-plan { grid-column:1 / -1; padding-left:48px; }.payment-toggle,.lead-card time { grid-column:1 / -1; }.step-addon-row { align-items:flex-start; }.step-addon-row button,.step-addon-row em { width:100%; text-align:center; }.payment-toggle { justify-self:stretch; }.source-badge { grid-row:auto; justify-self:start; } }
    .plan-accordion { margin:10px 0; border:1px solid #e8dce5; border-radius:14px; background:#fff; box-shadow:0 6px 16px #39223809; overflow:hidden; }.plan-accordion summary { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:15px 18px; color:#392c38; font-weight:800; cursor:pointer; list-style:none; }.plan-accordion summary::-webkit-details-marker { display:none; }.plan-accordion summary:after { content:'+'; display:grid; place-items:center; width:25px; height:25px; border-radius:50%; background:#f7eaf1; color:#8f3c66; font-size:1rem; }.plan-accordion[open] summary:after { content:'−'; }.plan-accordion summary small { margin-left:auto; color:#887c87; font-size:.72rem; font-weight:500; }.plan-editor { padding:0 18px 18px; }.plan-fields { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; }.plan-fields label { display:grid; gap:5px; color:#776873; font-size:.72rem; font-weight:700; }.plan-fields input,.field-config>input,.field-config select { min-width:0; padding:9px; border:1px solid #e4d7e0; border-radius:8px; color:#392c38; font:inherit; }.plan-fields .wide { grid-column:span 2; }.custom-config { display:grid; gap:9px; margin-top:16px; padding-top:13px; border-top:1px solid #f0e8ee; }.custom-config>strong { font-size:.82rem; }.field-config { display:flex; align-items:center; gap:8px; }.field-config>input:first-child { flex:1; }.required-check { display:flex; align-items:center; gap:5px; color:#776873; font-size:.72rem; }.field-config button,.add-field { padding:8px 10px; border:1px solid #e4d7e0; border-radius:8px; background:#fff; color:#71304f; cursor:pointer; }.add-field { justify-self:start; }
    .extra-steps-button { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:36px; padding:7px 11px; border:1px solid #e7c8da; border-radius:10px; background:linear-gradient(135deg,#fff7fb,#f5eafa); color:#81375e; font-size:.72rem; font-weight:800; white-space:nowrap; cursor:pointer; transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease; }.extra-steps-button:hover { transform:translateY(-1px); border-color:#d7a9c3; box-shadow:0 6px 15px #71304f1c; }.extra-steps-button span { display:grid; place-items:center; min-width:20px; height:20px; padding:0 5px; border-radius:99px; background:#8c3e67; color:#fff; font-size:.65rem; }
    .addon-modal-backdrop { position:fixed; z-index:1000; inset:0; display:grid; place-items:center; padding:20px; background:#25152380; backdrop-filter:blur(7px); animation:content-in .18s ease both; }.addon-modal { position:relative; width:min(100%,580px); max-height:min(84dvh,760px); overflow:auto; padding:28px; border:1px solid #f0d7e6; border-radius:22px; background:linear-gradient(145deg,#fff 0%,#fff8fc 65%,#f9f2ff 100%); box-shadow:0 24px 80px #170b1b40; animation:card-in .25s cubic-bezier(.2,.8,.2,1) both; }.addon-modal-close { position:absolute; top:16px; right:16px; display:grid; place-items:center; width:36px; height:36px; border:1px solid #ead9e4; border-radius:50%; background:#fff; color:#71304f; font-size:1.2rem; cursor:pointer; }.addon-modal-kicker { color:#a14e78; font-size:.68rem; font-weight:850; letter-spacing:.14em; }.addon-modal h2 { margin:7px 42px 4px 0; color:#372435; font:600 1.45rem Georgia,serif; }.addon-modal-email { margin:0 0 18px; color:#81717e; font-size:.82rem; overflow-wrap:anywhere; line-height:1.5; }.addon-request-card { margin-top:10px; padding:15px; border:1px solid #ead6e4; border-radius:14px; background:#fff; box-shadow:0 5px 15px #3d26360b; }.addon-request-heading,.addon-modal-total { display:flex; align-items:center; justify-content:space-between; gap:12px; }.addon-request-footer { display:grid; grid-template-columns:1fr; align-items:start; gap:12px; }.addon-request-heading { align-items:flex-start; }.addon-request-heading>span { display:grid; gap:3px; color:#4b3448; }.addon-request-heading small { color:#91818e; font-size:.72rem; }.addon-request-price { color:#8c315f; font-size:1.1rem; }.addon-request-steps { margin:12px 0; padding:11px 12px; border-radius:10px; background:linear-gradient(110deg,#fff7fb,#f8f2ff); color:#56394f; font-size:.8rem; font-weight:650; line-height:1.6; overflow-wrap:anywhere; }.addon-status { padding:6px 9px; border-radius:99px; background:#fff5e9; color:#9a6828; font-size:.7rem; font-weight:750; }.addon-status.is-paid { background:#edf8f1; color:#28764c; }.addon-actions { display:grid; grid-template-columns:1fr; gap:8px; }.addon-actions button { grid-column:1 / -1; }.addon-request-footer button { min-width:0; min-height:40px; padding:9px 11px; white-space:normal; line-height:1.35; border:0; border-radius:9px; background:linear-gradient(135deg,#a34c78,#773254); color:#fff; font-size:.72rem; font-weight:800; cursor:pointer; }.addon-request-footer button.addon-secondary { border:1px solid #e2cad8; background:#fff; color:#78465f; box-shadow:none; }.addon-request-footer button.addon-secondary:hover { background:#fff5f9; }.addon-empty { margin:14px 0 0; padding:13px; border:1px dashed #d9bfd0; border-radius:12px; background:#fffafd; color:#765a70; font-size:.8rem; line-height:1.5; }.addon-modal-total { margin-top:16px; padding-top:14px; border-top:1px solid #ecdee7; color:#776873; font-size:.8rem; }.addon-modal-total strong { color:#8c315f; font-size:1.05rem; }.addon-modal-total span { font-weight:700; }
    @media(max-width:480px) { .addon-modal-backdrop { padding:12px; }.addon-modal { padding:22px 17px; border-radius:18px; }.addon-request-footer { align-items:stretch; flex-direction:column; }.addon-actions { display:grid; grid-template-columns:1fr; }.addon-request-footer button { width:100%; } }
    @keyframes card-in { from { opacity:0; transform:translateY(10px) scale(.992); } to { opacity:1; transform:translateY(0) scale(1); } }
    @keyframes control-in { from { opacity:0; transform:translateY(9px); } to { opacity:1; transform:translateY(0); } }
    @keyframes content-in { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:translateY(0); } }
    .new-surprise:focus-visible,.signout:focus-visible,.actions a:focus-visible,.pagination button:focus-visible,.payment-toggle:focus-visible,.dashboard-summary:focus-visible { outline:3px solid #b9769a66; outline-offset:3px; }
    .lead-card { min-width:0; }.lead-info,.lead-plan { min-width:0; overflow-wrap:anywhere; }.lead-info a { overflow-wrap:anywhere; }
    @media(max-width:640px) {
      .dashboard { padding:18px 12px 30px; overflow-x:hidden; }
      .topbar { gap:14px; margin-bottom:18px; }.topbar h1 { font-size:1.55rem; }.header-actions { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:8px; }.header-actions button { min-height:42px; padding:9px 10px; font-size:.78rem; }
      .analytics { margin-bottom:16px; }.analytics-heading { gap:5px; }.analytics-heading h2 { font-size:1.2rem; }.analytics-updated { font-size:.68rem; }.kpi-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }.kpi-card { min-width:0; min-height:92px; padding:10px; grid-template-columns:30px minmax(0,1fr); gap:3px 8px; border-radius:13px; }.kpi-icon { width:30px; height:30px; border-radius:9px; }.kpi-label { font-size:.65rem; }.kpi-card strong { font-size:1.15rem; }.kpi-card small { font-size:.61rem; line-height:1.3; }.plan-breakdown { padding:12px; }
      .dashboard-accordion,.browse-panel { border-radius:16px; }.dashboard-summary,.browse-summary { gap:8px; padding:13px 12px; }.dashboard-summary strong,.browse-summary strong { font-size:1rem; }.accordion-meta { gap:7px; font-size:.68rem; }.accordion-meta i { width:25px; height:25px; }.accordion-body,.browse-content { padding:10px; }
      .toolbar { align-items:stretch; gap:9px; }.result-count { font-size:.72rem; }.project-tools { display:grid; grid-template-columns:minmax(0,1fr); gap:8px; }.search-box { box-sizing:border-box; width:100%; min-width:0; min-height:44px; }.request-filter,.request-filter select { box-sizing:border-box; width:100%; min-height:44px; }
      .project-card { display:grid; grid-template-columns:38px minmax(0,1fr); gap:9px 10px; padding:12px; }.project-avatar { grid-row:1 / span 2; }.project-info { grid-column:2; width:100%; }.project-info h2 { white-space:normal; overflow-wrap:anywhere; }.project-info .project-contact-detail { grid-template-columns:max-content minmax(0,1fr); gap:4px 7px; font-size:.7rem; }.project-info .project-updated { font-size:.68rem; }.actions { grid-column:1 / -1; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); width:100%; padding:0; }.actions a { display:flex; justify-content:center; align-items:center; min-height:40px; padding:8px 6px; font-size:.72rem; text-align:center; }
      .leads-heading { display:grid; gap:9px; align-items:stretch; }.lead-count { font-size:.72rem; }.lead-tools { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }.lead-tools input,.lead-tools select { box-sizing:border-box; width:100%; min-width:0; min-height:43px; font-size:.72rem; }.lead-tools input { grid-column:1 / -1; }.lead-tools select:last-of-type { min-width:0; }
      .lead-card { grid-template-areas:"avatar info" "avatar plan" "extra extra" "payment payment" "time time"; grid-template-columns:40px minmax(0,1fr); align-items:center; gap:9px 10px; padding:12px; border-radius:14px; }.lead-avatar { grid-area:avatar; align-self:start; }.lead-info { grid-area:info; }.lead-plan { grid-area:plan; }.extra-steps-button { grid-area:extra; justify-self:start; min-height:40px; }.payment-toggle { grid-area:payment; justify-self:stretch; min-height:40px; }.lead-card time { grid-area:time; margin:0; font-size:.67rem; }.lead-card time { justify-self:end; }.lead-info h3 { font-size:.86rem; }.lead-info p { gap:4px 7px; font-size:.7rem; }.lead-plan { font-size:.72rem; }.lead-plan span,.lead-card time { font-size:.68rem; }.lead-plan small { font-size:.67rem; }
      .plan-accordion summary { align-items:flex-start; flex-wrap:wrap; padding:13px; }.plan-accordion summary small { width:100%; margin:0; }.plan-editor { padding:0 12px 14px; }.plan-fields { grid-template-columns:repeat(2,minmax(0,1fr)); }.plan-fields label { min-width:0; }.plan-fields input { box-sizing:border-box; width:100%; }.field-config { align-items:stretch; flex-wrap:wrap; }.field-config>input:first-child { flex-basis:100%; }.field-config select { flex:1; }.required-check { flex:1; }.field-config button { flex:none; }
      .addon-modal-backdrop { padding:12px; align-items:end; }.addon-modal { box-sizing:border-box; width:100%; max-height:88dvh; padding:22px 17px max(18px,env(safe-area-inset-bottom)); border-radius:20px 20px 14px 14px; }.addon-modal h2 { font-size:1.25rem; }.addon-request-footer { align-items:stretch; flex-direction:column; }.addon-request-footer button { width:100%; min-height:42px; }.addon-request-steps { font-size:.76rem; }
      .pagination { gap:10px; }.pagination span { font-size:.75rem; }
    }
    @media(max-width:380px) {
      .dashboard { padding-right:9px; padding-left:9px; }.topbar h1 { font-size:1.4rem; }.header-actions { grid-template-columns:1fr; }.header-actions button { width:100%; }.kpi-card { grid-template-columns:1fr; }.kpi-icon { display:none; }.kpi-card strong { grid-row:auto; }.lead-tools { grid-template-columns:1fr; }.lead-tools input { grid-column:auto; }.actions { grid-template-columns:1fr; }.plan-fields { grid-template-columns:1fr; }.plan-fields .wide { grid-column:auto; }.addon-request-heading { align-items:flex-start; }
    }    @media(prefers-reduced-motion:reduce) { *,*::before,*::after { animation-duration:.01ms !important; animation-iteration-count:1 !important; scroll-behavior:auto !important; transition-duration:.01ms !important; } }
    @media(max-width:760px) { .kpi-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:760px) { .toolbar { align-items:flex-start; flex-direction:column; }.project-tools { width:100%; }.search-box { flex:1 1 auto; width:auto; min-width:0; }.request-filter { flex:0 0 160px; } }
    @media(max-width:640px) { .dashboard { padding:22px 12px; }.topbar { align-items:flex-start; flex-direction:column; }.header-actions { width:100%; }.header-actions button { flex:1; justify-content:center; }.browse-content,.accordion-body { padding:10px; }.browse-summary,.dashboard-summary { padding:14px; }.toolbar { align-items:stretch; flex-direction:column; }.project-tools { align-items:stretch; flex-direction:column; }.search-box { flex:1 1 auto; width:100%; }.request-filter { flex:1 1 auto; }.request-filter select { width:100%; }.project-card { align-items:flex-start; flex-wrap:wrap; } .project-info { flex:1 1 calc(100% - 52px); }.project-info .project-contact-detail { grid-template-columns:max-content minmax(0,1fr); }.actions { width:100%; padding-left:50px; } .plan-fields { grid-template-columns:1fr 1fr; }.plan-fields .wide { grid-column:span 2; }.field-config { flex-wrap:wrap; }.analytics-heading { align-items:flex-start; flex-direction:column; }.kpi-grid { gap:8px; }.kpi-card { padding:11px; grid-template-columns:32px 1fr; }.kpi-icon { width:32px; height:32px; }.leads-heading { align-items:stretch; flex-direction:column; }.lead-tools { align-items:stretch; flex-wrap:wrap; }.lead-tools input { width:100%; flex:1 1 100%; }.lead-tools select { flex:1; }.dashboard-summary strong,.browse-summary strong { font-size:1rem; } }
    @media (max-width: 760px) {
      .browse-panel .toolbar {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: stretch;
        gap: 9px;
      }

      .browse-panel .project-tools {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 155px);
        align-items: stretch;
      }

      .browse-panel .search-box,
      .browse-panel .request-filter select {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        min-height: 46px;
      }

      .browse-panel .search-box {
        padding-inline: 10px;
      }

      .browse-panel .search-box input,
      .browse-panel .request-filter select {
        font-size: 16px;
      }

      .browse-panel .clear-search {
        flex: 0 0 44px;
        width: 44px;
        height: 44px;
      }

      .browse-panel .project-card {
        display: grid;
        grid-template-columns: 38px minmax(0, 1fr);
        align-items: start;
        gap: 10px;
        min-width: 0;
        padding: 12px;
      }

      .browse-panel .project-avatar { grid-row: 1; }
      .browse-panel .project-info { grid-column: 2; }
      .browse-panel .project-info h2 { white-space: normal; overflow-wrap: anywhere; }
      .browse-panel .project-contact-detail {
        grid-template-columns: max-content minmax(0, 1fr);
        column-gap: 8px;
        font-size: .76rem;
      }

      .browse-panel .actions {
        grid-column: 1 / -1;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        width: auto;
        padding: 9px 0 0;
        border-top: 1px solid #f0e7ed;
      }

      .browse-panel .actions a {
        box-sizing: border-box;
        display: grid;
        place-items: center;
        min-height: 44px;
        padding: 8px 5px;
        text-align: center;
        line-height: 1.25;
      }

      .browse-panel .pagination button { width: 44px; height: 44px; }
    }

    @media (max-width: 540px) {
      .browse-panel .project-tools { grid-template-columns: minmax(0, 1fr); }
    }

    @media (max-width: 360px) {
      .browse-panel .actions { grid-template-columns: minmax(0, 1fr); }
      .browse-panel .browse-summary-meta { flex-shrink: 0; }
      .browse-panel .project-card { grid-template-columns: 30px minmax(0, 1fr); gap: 8px; }
      .browse-panel .project-avatar { width: 30px; height: 30px; }
    }
    /* Actual payment amount editor in each plan request. */
    .lead-card {
      grid-template-columns:38px minmax(140px,1.1fr) minmax(125px,.8fr) minmax(175px,1fr) minmax(96px,auto);
      grid-template-areas:"avatar info plan payment time" "avatar info plan payment extra";
      align-items:center;
    }
    .lead-card .lead-avatar { grid-area:avatar; }
    .lead-card .lead-info { grid-area:info; }
    .lead-card .lead-plan { grid-area:plan; }
    .lead-card .extra-steps-button { grid-area:extra; justify-self:end; }
    .lead-card time { grid-area:time; justify-self:end; }
    .lead-payment-controls { grid-area:payment; display:grid; gap:6px; min-width:0; }
    .payment-amount-label { color:#73616e; font-size:.7rem; font-weight:750; }
    .payment-amount-row { display:flex; align-items:stretch; gap:6px; min-width:0; }
    .payment-amount-row input { flex:1; width:0; min-width:0; min-height:36px; padding:7px 9px; box-sizing:border-box; border:1px solid #e4d7e0; border-radius:8px; background:#fff; color:#392c38; font:600 .8rem 'Inter',Arial,sans-serif; }
    .payment-amount-save { flex:none; min-height:36px; padding:7px 11px; border:0; border-radius:8px; background:#8f4368; color:#fff; font:.75rem/1.2 'Inter',Arial,sans-serif; font-weight:750; cursor:pointer; }
    .payment-amount-save:disabled,.lead-payment-controls .payment-toggle:disabled { opacity:.55; cursor:default; }
    .payment-amount-row input:focus-visible,.payment-amount-save:focus-visible { outline:3px solid #b9769a66; outline-offset:2px; }
    .lead-payment-controls .payment-toggle { grid-area:auto; grid-column:auto; justify-self:stretch; width:100%; min-height:34px; }
    @media(max-width:760px) {
      .lead-card { grid-template-columns:38px minmax(0,1fr); grid-template-areas:"avatar info" "avatar plan" "payment payment" "extra time"; gap:10px; }
      .lead-card .lead-info,.lead-card .lead-plan { padding-left:0; }
      .lead-card .extra-steps-button { justify-self:start; }
      .payment-amount-row input,.payment-amount-save { min-height:42px; }
      .lead-payment-controls .payment-toggle { min-height:40px; }
    }
    .addon-payment-editor { display:grid; gap:6px; padding:10px 12px; margin:0 0 12px; border:1px solid #ead5e4; border-radius:10px; background:#fff9fc; }
    .addon-payment-editor label { color:#745568; font-size:.75rem; font-weight:750; }
    .addon-payment-editor small { color:#28764c; font-size:.73rem; font-weight:750; }
    .addon-payment-editor .payment-amount-row input { min-height:40px; }
    .addon-payment-editor .payment-amount-save { min-height:40px; }
    .addon-payment-message { margin:14px 0 0; line-height:1.5; }
    .addon-actions button:disabled { opacity:.55; cursor:default; }
    .project-management { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-top:7px; }
    .project-status-switch { display:inline-flex; align-items:center; gap:7px; min-height:30px; padding:4px 9px; border:1px solid #c3e4d0; border-radius:8px; background:#edf8f1; color:#286749; font:inherit; font-size:.75rem; font-weight:750; cursor:pointer; }
    .project-status-switch.is-inactive { border-color:#ead0d5; background:#fff0f2; color:#9d3949; }
    .project-switch-track { display:block; position:relative; flex:none; width:31px; height:18px; border-radius:999px; background:#3d9764; transition:background .18s ease; }
    .project-switch-track span { position:absolute; top:3px; left:3px; width:12px; height:12px; border-radius:50%; background:white; transform:translateX(13px); transition:transform .2s ease; box-shadow:0 1px 3px #0002; }
    .is-inactive .project-switch-track { background:#bb6b76; }
    .is-inactive .project-switch-track span { transform:translateX(0); }
    .project-status-switch:disabled { opacity:.6; cursor:wait; }
    .dashboard .project-card.project-inactive { border-color:#eacfd7; background:#fffafb; }
    .launch-disabled { display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:40px; padding:8px 11px; border:1px solid #eadce3; border-radius:10px; background:#f3edf1; color:#8b6c7d; font-size:.78rem; font-weight:700; }
    .project-status-message { margin:12px 0; padding:12px 14px; border-radius:10px; border:1px solid #c8e5d3; background:#edf8f1; color:#286749; font-size:.82rem; }
    .project-status-message.status-error { border-color:#eed0d9; background:#fff1f4; color:#a1284c; }
    .payment-settings-form { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto; align-items:end; gap:12px; }
    .payment-settings-form label { display:grid; gap:6px; font-size:.78rem; font-weight:700; color:#766a78; }
    .payment-settings-form input { min-width:0; width:100%; min-height:44px; padding:10px; border:1px solid #e0d6df; border-radius:10px; background:#fff; color:#312633; font:inherit; font-size:16px; }
    .payment-settings-form .new-surprise { min-height:44px; justify-content:center; }
    .payment-setting-note { color:#766a78; font-size:.78rem; margin:12px 0 0; }
    .receipt-view-button { display:flex; align-items:center; justify-content:center; gap:6px; min-height:38px; padding:7px 9px; border:1px solid #cdbbdc; background:#f5effa; color:#654a86; font:inherit; font-size:.72rem; font-weight:700; border-radius:9px; cursor:pointer; }
    .receipt-modal { width:min(100%,590px); }
    .receipt-plan { padding:10px 12px; border-radius:10px; background:#f6edf3; color:#7e365a; font-weight:700; font-size:.85rem; }
    .receipt-modal img { display:block; max-width:100%; max-height:62dvh; margin:auto; object-fit:contain; border:1px solid #e9e1e7; border-radius:12px; }
    @media(max-width:640px) { .payment-settings-form { grid-template-columns:1fr; } }
    /* Admin dashboard visual system */
    .dashboard {
      --admin-ink:#312633;
      --admin-muted:#766a78;
      --admin-accent:#7e365a;
      --admin-border:#e9e1e7;
      box-sizing:border-box;
      min-height:100dvh;
      padding:clamp(16px,3vw,40px) clamp(12px,3vw,36px) 48px;
      background:linear-gradient(150deg,#f6eff4 0%,#f8f7f9 42%,#f4f1f5 100%);
      color:var(--admin-ink);
      font-family:'Inter','Poppins',Arial,sans-serif;
    }
    .dashboard *, .dashboard *::before, .dashboard *::after { box-sizing:border-box; }
    .dashboard .topbar {
      padding:clamp(17px,3vw,28px);
      margin-bottom:28px;
      border-radius:22px;
      color:white;
      background:radial-gradient(ellipse at 85% 0%,#ad6b92 0%,transparent 56%),linear-gradient(125deg,#382539,#63334f 70%);
      box-shadow:0 12px 32px #41233b24;
    }
    .admin-brand { display:flex; align-items:center; gap:14px; min-width:0; }
    .admin-mark { flex:none; display:grid; place-items:center; width:54px; height:54px; border:1px solid #ffffff48; border-radius:17px; background:#ffffff1b; color:#ffe7d5; font-size:1.4rem; }
    .topbar .eyebrow { color:#f0c4dd; letter-spacing:.17em; font-size:.66rem; }
    .topbar h1 { color:#fff; font-size:clamp(1.35rem,3vw,2rem); letter-spacing:-.035em; font-weight:750; }
    .topbar .new-surprise { background:#fff2e7; color:#66334e; box-shadow:0 5px 15px #25172833; min-height:44px; }
    .topbar .signout { min-height:44px; background:#ffffff12; border-color:#ffffff45; color:#fff; }
    .analytics-heading h2 { font-family:inherit; font-weight:750; letter-spacing:-.035em; font-size:clamp(1.25rem,2.4vw,1.65rem); }
    .analytics-updated { color:var(--admin-muted); }
    .kpi-grid { gap:14px; }
    .kpi-card { position:relative; min-height:132px; grid-template-columns:42px minmax(0,1fr); gap:5px 12px; padding:18px; border:1px solid var(--admin-border); border-radius:17px; background:#fff; box-shadow:0 3px 14px #39223807; overflow:hidden; }
    .kpi-icon { width:42px; height:42px; border-radius:13px; font-size:1.05rem; }
    .kpi-label { color:#6e6170; font-size:.75rem; font-weight:700; }
    .kpi-card strong { font-size:clamp(1.35rem,2.4vw,1.95rem); font-weight:750; letter-spacing:-.035em; overflow-wrap:anywhere; font-variant-numeric:tabular-nums; }
    .kpi-card small { color:#766b79; font-size:.7rem; line-height:1.35; }
    .plan-breakdown { padding:19px 21px; border-radius:17px; border-color:var(--admin-border); box-shadow:none; }
    .breakdown-title { font-size:.86rem; }
    .plan-mix { font-size:.78rem; gap:7px; margin-top:12px; }
    .mix-track { height:9px; background:#f1eaf0; }
    .mix-track span { background:linear-gradient(90deg,#ad6a8f,#73405e); }
    .plan-mix:nth-of-type(odd) .mix-track span { background:linear-gradient(90deg,#8a7ec0,#65548e); }
    .dashboard .dashboard-accordion {
      width:min(100%,1200px); margin:14px auto 0;
      border:1px solid var(--admin-border); border-radius:18px; background:#fff;
      box-shadow:0 3px 16px #39223808;
    }
    .dashboard .dashboard-summary { min-height:84px; gap:12px; padding:18px 22px; }
    .dashboard .dashboard-summary>span:first-child { gap:5px; }
    .dashboard .dashboard-summary strong { font:750 clamp(1rem,2vw,1.2rem)/1.3 'Inter','Poppins',Arial,sans-serif; letter-spacing:-.025em; color:var(--admin-ink); }
    .dashboard .dashboard-summary .eyebrow { color:var(--admin-accent); font-size:.64rem; }
    .dashboard .accordion-meta { gap:10px; color:#716475; font-size:.76rem; }
    .dashboard .accordion-meta i { flex:none; width:32px; height:32px; border-radius:10px; background:#f5eaf1; }
    .dashboard .accordion-body { padding:18px; background:#faf8fa; border-top:1px solid var(--admin-border); }
    .dashboard .project-card,.dashboard .lead-card { border-color:var(--admin-border); border-radius:15px; padding:17px; box-shadow:0 3px 10px #39223806; }
    .dashboard .project-card:hover,.dashboard .lead-card:hover { border-color:#d6bed0; box-shadow:0 7px 18px #3922380b; transform:none; }
    .dashboard .project-avatar,.dashboard .lead-avatar,.approval-icon { width:40px; height:40px; border-radius:12px; background:#f2e5f0; color:#88496c; }
    .dashboard .project-info h2,.dashboard .lead-info h3 { font-size:1rem; font-weight:750; color:var(--admin-ink); }
    .dashboard .project-info h2 { white-space:normal; overflow-wrap:anywhere; }
    .dashboard .project-contact-detail { margin-top:10px; color:#645869; }
    .dashboard .project-info .project-updated { color:var(--admin-muted); }
    .dashboard .actions a,.dashboard .name-edit-button { min-height:40px; display:inline-flex; align-items:center; justify-content:center; gap:6px; font-size:.78rem; font-weight:700; border-radius:10px; }
    .dashboard .actions .launch,.dashboard .approve-name { border:1px solid #7e365a; background:#7e365a; color:white; }
    .dashboard .edit-name-link { min-height:30px; padding:4px 9px; border:0; background:#f6edf3; font-size:.72rem; color:var(--admin-accent); }
    .dashboard .name-edit-panel { padding:10px; border:1px solid #e8d8e3; border-radius:12px; background:#fcf7fa; align-items:stretch; }
    .dashboard .name-edit-panel input { flex:1 1 160px; min-width:0; font:inherit; font-size:.82rem; background:#fff; }
    .dashboard .name-requests-section .accordion-body { display:grid; gap:10px; }
    .dashboard .name-approval-card { display:grid; grid-template-columns:40px minmax(0,1fr) auto; align-items:center; gap:12px; }
    .approval-icon { display:grid; place-items:center; color:#93642e; background:#fff1d9; }
    .dashboard .name-approval-card .project-info p { display:block; font-size:.75rem; }
    .pending-count { padding:6px 9px; border-radius:8px; background:#f3edf2; color:#766a78; }
    .pending-count.has-pending { background:#fff0d5; color:#956324; }
    .dashboard .empty { margin:0; padding:22px; background:#fff; border-color:#e2d7e0; }
    .dashboard .notice { width:min(100%,1200px); margin:12px auto; padding:12px 16px; border:1px solid #e7cfdf; border-radius:12px; background:#fff; color:var(--admin-accent); font-size:.85rem; }
    .dashboard .search-box,.dashboard .request-filter select,.dashboard .lead-tools input,.dashboard .lead-tools select { min-height:44px; border-color:#e0d6df; background:#fff; border-radius:10px; }
    .dashboard .lead-payment-controls { padding:10px; border:1px solid #e8dfe7; border-radius:12px; background:#faf6f9; gap:8px; }
    .dashboard .payment-amount-row input { border-radius:9px; min-height:40px; font-variant-numeric:tabular-nums; }
    .dashboard .payment-amount-save { min-height:40px; border-radius:9px; background:#7e365a; }
    .dashboard .lead-payment-controls .payment-toggle { min-height:38px; border-radius:9px; }
    .dashboard .pagination button { width:42px; height:42px; border-radius:10px; }
    .dashboard .plan-accordion { border-radius:13px; box-shadow:none; }
    .dashboard .plan-fields input,.dashboard .field-config input,.dashboard .field-config select { min-height:42px; }
    .dashboard .addon-modal { background:#fff; border-radius:22px; }
    .dashboard .addon-modal h2 { font:750 1.35rem/1.3 'Inter','Poppins',Arial,sans-serif; }
    .dashboard button:focus-visible,.dashboard a:focus-visible,.dashboard summary:focus-visible,.dashboard input:focus-visible,.dashboard select:focus-visible { outline:3px solid #bc7caa77; outline-offset:2px; }
    @media (max-width:760px) {
      .dashboard .topbar { margin-bottom:22px; border-radius:17px; }
      .admin-mark { width:44px; height:44px; border-radius:12px; }
      .dashboard .kpi-grid { gap:9px; }
      .dashboard .kpi-card { min-height:116px; padding:12px 10px; grid-template-columns:30px minmax(0,1fr); gap:5px 8px; }
      .dashboard .kpi-icon { display:grid; width:30px; height:30px; border-radius:9px; font-size:.85rem; }
      .dashboard .kpi-label { font-size:.68rem; }
      .dashboard .kpi-card strong { font-size:clamp(1.12rem,4.4vw,1.5rem); }
      .dashboard .kpi-card small { font-size:.64rem; }
      .dashboard .dashboard-summary { padding:15px 13px; min-height:75px; }
      .dashboard .accordion-meta { font-size:.68rem; gap:7px; }
      .dashboard .accordion-meta i { width:27px; height:27px; }
      .dashboard .accordion-body { padding:10px; }
      .dashboard .project-card,.dashboard .lead-card { padding:12px; }
      .dashboard .name-approval-card { grid-template-columns:40px minmax(0,1fr); }
      .dashboard .name-approval-card .approve-name { grid-column:1 / -1; width:100%; }
      .dashboard .lead-payment-controls { padding:12px; }
      .dashboard .lead-tools input,.dashboard .lead-tools select,.dashboard .name-edit-panel input,.dashboard .payment-amount-row input { font-size:16px; }
      .dashboard .lead-tools select:last-of-type { min-width:0; }
    }
    @media (max-width:380px) {
      .dashboard .kpi-card { grid-template-columns:1fr; }
      .dashboard .kpi-icon { grid-row:auto; }
      .dashboard .header-actions { grid-template-columns:1fr; }
      .dashboard .name-edit-panel input { flex-basis:100%; }
    }
  `]
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  readonly maxAvailableSteps = STEP_REGISTRY.length;
  projects: SurpriseProject[] = [];
  savingProjectStatus = new Set<string>();
  projectStatusMessage = '';
  projectStatusError = false;

  async toggleProjectStatus(project: SurpriseProject): Promise<void> {
    const id = project.uniqueId;
    if (this.savingProjectStatus.has(id)) return;
    const active = project.active === false;
    this.savingProjectStatus.add(id);
    this.projectStatusMessage = '';
    this.projectStatusError = false;
    try {
      await this.projectsService.setProjectActive(id, active);
      this.projects = await this.projectsService.getProjects();
      this.projectStatusMessage = active
        ? 'Surprise link is active again for ' + project.name + '.'
        : 'Surprise link is disabled for ' + project.name + '.';
    } catch (error) {
      this.projectStatusError = true;
      this.projectStatusMessage = error instanceof Error ? error.message : 'Could not update surprise status.';
    } finally {
      this.savingProjectStatus.delete(id);
    }
  }
  paymentSettings: PaymentSettings = { upiId: '', payeeName: '' };
  savingPaymentSettings = false;
  paymentSettingsMessage = '';
  receiptLead: EnrollmentLead | null = null;
  receiptLoading = false;
  receiptError = '';
  receiptImageUrl = '';
  private receiptRequest = 0;

  async savePaymentSettings(): Promise<void> {
    if (this.savingPaymentSettings) return;
    this.savingPaymentSettings = true;
    this.paymentSettingsMessage = '';
    try {
      await this.projectsService.savePaymentSettings(this.paymentSettings);
      this.paymentSettingsMessage = 'UPI payment details saved.';
    } catch (error) {
      this.paymentSettingsMessage = error instanceof Error ? error.message : 'Could not save payment details.';
    } finally {
      this.savingPaymentSettings = false;
    }
  }

  async viewPaymentScreenshot(lead: EnrollmentLead): Promise<void> {
    if (!lead.paymentScreenshotPath) return;
    this.closePaymentScreenshot();
    const request = ++this.receiptRequest;
    this.receiptLead = lead;
    this.receiptLoading = true;
    try {
      const blob = await this.projectsService.loadPaymentScreenshot(lead.paymentScreenshotPath);
      if (request === this.receiptRequest) this.receiptImageUrl = URL.createObjectURL(blob);
    } catch (error) {
      if (request === this.receiptRequest) this.receiptError = error instanceof Error ? error.message : 'Could not load payment screenshot.';
    } finally {
      if (request === this.receiptRequest) this.receiptLoading = false;
    }
  }

  closePaymentScreenshot(): void {
    this.receiptRequest++;
    if (this.receiptImageUrl) URL.revokeObjectURL(this.receiptImageUrl);
    this.receiptImageUrl = '';
    this.receiptLead = null;
    this.receiptLoading = false;
    this.receiptError = '';
  }
  editingRecipientId: string | null = null;
  recipientNameDraft = '';
  savingRecipientName = false;
  recipientNameMessage = '';

  get pendingNameRequests(): SurpriseProject[] {
    return this.projects.filter(project => project.recipientNameRequest?.status === 'pending');
  }

  editRecipientName(project: SurpriseProject): void {
    this.editingRecipientId = project.uniqueId;
    this.recipientNameDraft = project.name;
  }

  async saveRecipientName(project: SurpriseProject, approve = false): Promise<void> {
    if (this.savingRecipientName) return;
    this.savingRecipientName = true;
    this.recipientNameMessage = '';
    try {
      await this.projectsService.changeRecipientName(project.uniqueId, this.recipientNameDraft, approve);
      this.projects = await this.projectsService.getProjects();
      this.editingRecipientId = null;
      this.recipientNameMessage = 'Recipient name and surprise link updated successfully.';
    } catch (error) {
      this.recipientNameMessage = error instanceof Error ? error.message : 'Could not update recipient name.';
    } finally {
      this.savingRecipientName = false;
    }
  }
  enrollments: EnrollmentLead[] = [];
  plans: PlanConfig[] = DEFAULT_PLANS.map(plan => structuredClone(plan));
  savingPlans = false;
  planMessage = '';
  stepAddonMessage = '';
  stepAddonError = false;
  paymentActionMessage = '';
  paymentActionError = false;
  paymentDrafts: Record<string, number | null | undefined> = {};
  savingPayments = new Set<string>();
  addOnPaymentDrafts: Record<string, number | null | undefined> = {};
  savingAddOnPayments = new Set<string>();
  selectedAddOnLead: EnrollmentLead | null = null;
  loading = true;
  errorMessage = '';
  private navigationSubscription?: Subscription;
  private stopWatchingEnrollments?: () => void;
  searchTerm = '';
  projectTypeFilter: 'all' | 'website' | 'manual' = 'all';
  currentPage = 1;
  readonly pageSize = 4;
  leadSearch = '';
  leadSourceFilter: 'all' | 'website' | 'manual' | 'addons' = 'all';
  leadPlanFilter: 'all' | PlanConfig['id'] = 'all';
  leadPaymentFilter: 'all' | 'paid' | 'pending' = 'all';
  leadPage = 1;
  readonly leadPageSize = 3;

  get filteredEnrollments(): EnrollmentLead[] {
    const query = this.leadSearch.trim().toLowerCase();
    return this.enrollments.filter(lead => {
      const sourceMatches = this.leadSourceFilter === 'all' ||
        (this.leadSourceFilter === 'addons' ? this.stepAddOnEntries(lead).length > 0 :
          this.leadSourceFilter === 'manual' ? lead.isManual === true : lead.isManual !== true);
      const planMatches = this.leadPlanFilter === 'all' || lead.plan === this.leadPlanFilter;
      const paymentMatches = this.leadPaymentFilter === 'all' || (this.leadPaymentFilter === 'paid' ? lead.paymentDone === true : lead.paymentDone !== true);
      const textMatches = !query || [lead.name, lead.email, lead.phone, lead.plan, String(lead.price)].some(value => value.toLowerCase().includes(query));
      return sourceMatches && planMatches && paymentMatches && textMatches;
    });
  }
  get leadPageCount(): number { return Math.max(1, Math.ceil(this.filteredEnrollments.length / this.leadPageSize)); }
  get leadRangeEnd(): number { return Math.min(this.leadPage * this.leadPageSize, this.filteredEnrollments.length); }
  get pagedEnrollments(): EnrollmentLead[] { const start = (this.leadPage - 1) * this.leadPageSize; return this.filteredEnrollments.slice(start, start + this.leadPageSize); }
  onLeadFilterChange(): void { this.leadPage = 1; }
  changeLeadPage(page: number): void { this.leadPage = Math.min(this.leadPageCount, Math.max(1, page)); }

  get paidEnrollments(): number { return this.enrollments.filter(lead => lead.paymentDone === true).length; }
  get pendingPayments(): number { return this.enrollments.length - this.paidEnrollments; }
  stepAddOnTotal(lead: EnrollmentLead): number { return getEnrollmentAddOnRevenue(lead); }
  planReceivedAmount(lead: EnrollmentLead): number { return getEnrollmentPlanAmount(lead); }
  totalPaid(lead: EnrollmentLead): number { return getEnrollmentTotalPaid(lead); }
  get paidRevenue(): number {
    return Math.round(this.enrollments.reduce((sum, lead) => sum + this.totalPaid(lead), 0) * 100) / 100;
  }
  paymentAmountInput(lead: EnrollmentLead): number | null {
    const draft = this.paymentDrafts[lead.id];
    return draft === undefined ? this.planReceivedAmount(lead) : draft;
  }
  isPaymentAmountValid(lead: EnrollmentLead): boolean {
    return isValidPlanReceivedAmount(this.paymentAmountInput(lead));
  }
  get paymentRate(): number { return this.enrollments.length ? Math.round(this.paidEnrollments / this.enrollments.length * 100) : 0; }
  planRequestCount(id: 'premium' | 'pro-premium'): number { return this.enrollments.filter(lead => lead.plan === id).length; }
  planRequestShare(id: 'premium' | 'pro-premium'): number { return this.enrollments.length ? this.planRequestCount(id) / this.enrollments.length * 100 : 0; }

  get filteredProjects(): SurpriseProject[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.projects.filter(project => {
      const sourceMatches = this.projectTypeFilter === 'all' || (this.projectTypeFilter === 'manual' ? project.isManual === true : project.isManual !== true);
      const queryMatches = !query || project.name.toLowerCase().includes(query) || String(project.age).includes(query) || project.uniqueId.toLowerCase().includes(query);
      return sourceMatches && queryMatches;
    });
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filteredProjects.length / this.pageSize));
  }

  get projectRangeEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredProjects.length);
  }

  get pagedProjects(): SurpriseProject[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredProjects.slice(start, start + this.pageSize);
  }

  onSearchChange(): void { this.currentPage = 1; }

  changePage(page: number): void {
    this.currentPage = Math.min(this.pageCount, Math.max(1, page));
  }

  constructor(private projectsService: SurpriseRtdbService, private authService: AdminAuthService, private router: Router) {}

  async ngOnInit(): Promise<void> {
    this.navigationSubscription = this.router.events.subscribe(event => {
      if (event instanceof NavigationStart && event.navigationTrigger === 'popstate' && event.url === '/admin/login') {
        void this.authService.signOut();
      }
    });
    try {
      if (!await this.authService.isSignedIn()) {
        await this.router.navigate(['/admin/login']);
        return;
      }
      this.projects = await this.projectsService.getProjects();
      this.enrollments = await this.projectsService.getEnrollments();
      this.stopWatchingEnrollments = this.projectsService.watchEnrollments(enrollments => {
        this.enrollments = enrollments;
        this.leadPage = Math.min(this.leadPage, this.leadPageCount);
        if (this.selectedAddOnLead) {
          this.selectedAddOnLead = enrollments.find(lead => lead.id === this.selectedAddOnLead?.id) || null;
        }
      });
      this.plans = await this.projectsService.getPlans();
      this.paymentSettings = await this.projectsService.getPaymentSettings();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Could not load projects.';
    } finally {
      this.loading = false;
    }
  }

  ngOnDestroy(): void {
    this.closePaymentScreenshot();
    this.navigationSubscription?.unsubscribe();
    this.stopWatchingEnrollments?.();
  }

  async logout(): Promise<void> {
    await this.authService.signOut();
    await this.router.navigate(['/admin/login']);
  }

  async createSurprise(): Promise<void> {
    await this.router.navigate(['/start-surprise'], { queryParams: { returnTo: 'admin' } });
  }

  planFor(id: 'premium' | 'pro-premium'): PlanConfig { return this.plans.find(plan => plan.id === id) || DEFAULT_PLANS.find(plan => plan.id === id)!; }
  customFieldEntries(lead: EnrollmentLead): [string, string][] {
    const fields = this.planFor(lead.plan).fields || [];
    return Object.entries(lead.customFields || {}).map(([key, value]) => {
      const configuredLabel = fields.find(field => field.key === key)?.label?.trim();
      const readableKey = key.replace(/^field_\d+$/i, 'Additional detail').replace(/[_-]+/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2');
      const fallbackLabel = readableKey.replace(/^\w/, character => character.toUpperCase());
      return [configuredLabel || fallbackLabel, value];
    });
  }
  stepAddOnEntries(lead: EnrollmentLead): StepAddOnGroup[] {
    return this.projectsService.getEnrollmentStepAddOnGroups(lead);
  }
  openStepAddOnDialog(lead: EnrollmentLead): void { this.selectedAddOnLead = lead; this.stepAddonMessage = ''; this.stepAddonError = false; }
  closeStepAddOnDialog(): void { this.selectedAddOnLead = null; }
  stepAddOnTitle(addOn: StepAddOnGroup): string {
    return addOn.stepIds.map(stepId => {
      const step = STEP_REGISTRY.find(item => item.id === stepId);
      return step ? `${step.label}: ${step.title}` : 'Extra surprise step';
    }).join(', ');
  }
  trackAddOnGroup(_index: number, addOn: StepAddOnGroup): string { return addOn.id; }

  addOnPaymentKey(lead: EnrollmentLead, addOn: StepAddOnGroup): string {
    return lead.id + ':' + addOn.id;
  }

  addOnPaymentAmount(lead: EnrollmentLead, addOn: StepAddOnGroup): number | null {
    const draft = this.addOnPaymentDrafts[this.addOnPaymentKey(lead, addOn)];
    return draft === undefined ? addOn.receivedAmount ?? addOn.amount : draft;
  }

  isAddOnPaymentAmountValid(lead: EnrollmentLead, addOn: StepAddOnGroup): boolean {
    return isValidPlanReceivedAmount(this.addOnPaymentAmount(lead, addOn));
  }

  async markStepAddOnPaid(lead: EnrollmentLead, addOn: StepAddOnGroup): Promise<void> {
    const key = this.addOnPaymentKey(lead, addOn);
    if (this.savingAddOnPayments.has(key)) return;
    const amount = this.addOnPaymentAmount(lead, addOn);
    if (!isValidPlanReceivedAmount(amount)) {
      this.stepAddonMessage = 'Enter a non-negative amount with up to two decimal places.';
      this.stepAddonError = true;
      return;
    }
    this.savingAddOnPayments.add(key);
    this.stepAddonMessage = '';
    this.stepAddonError = false;
    try {
      await this.projectsService.approveStepAddOn(lead.id, addOn.id, amount);
      delete this.addOnPaymentDrafts[key];
      this.enrollments = await this.projectsService.getEnrollments();
      if (this.selectedAddOnLead?.id === lead.id) {
        this.selectedAddOnLead = this.enrollments.find(item => item.id === lead.id) || null;
      }
      this.projects = await this.projectsService.getProjects();
      this.stepAddonMessage = amount === 0
        ? 'Complimentary extra steps approved. ₹0 collected.'
        : `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })} collected for the extra steps. All requested steps are unlocked.`;
    } catch (error) {
      this.stepAddonError = true;
      this.stepAddonMessage = error instanceof Error ? error.message : 'Could not save the step add-on payment.';
    } finally {
      this.savingAddOnPayments.delete(key);
    }
  }

  async undoStepAddOnPayment(lead: EnrollmentLead, addOn: StepAddOnGroup): Promise<void> {
    const key = this.addOnPaymentKey(lead, addOn);
    if (this.savingAddOnPayments.has(key)) return;
    this.savingAddOnPayments.add(key);
    this.stepAddonMessage = '';
    this.stepAddonError = false;
    try {
      await this.projectsService.reopenPaidStepAddOn(lead.id, addOn.id);
      delete this.addOnPaymentDrafts[key];
      this.enrollments = await this.projectsService.getEnrollments();
      if (this.selectedAddOnLead?.id === lead.id) {
        this.selectedAddOnLead = this.enrollments.find(item => item.id === lead.id) || null;
      }
      this.projects = await this.projectsService.getProjects();
      this.stepAddonMessage = 'Payment was reversed. The extra steps are pending again and can be edited by the user.';
    } catch (error) {
      this.stepAddonError = true;
      this.stepAddonMessage = error instanceof Error ? error.message : 'Could not reopen the extra-step request.';
    } finally {
      this.savingAddOnPayments.delete(key);
    }
  }

  async cancelStepAddOn(lead: EnrollmentLead, addOn: StepAddOnGroup): Promise<void> {
    const key = this.addOnPaymentKey(lead, addOn);
    if (this.savingAddOnPayments.has(key)) return;
    this.savingAddOnPayments.add(key);
    this.stepAddonMessage = '';
    this.stepAddonError = false;
    try {
      await this.projectsService.cancelPendingStepAddOn(lead.id, addOn.id);
      delete this.addOnPaymentDrafts[key];
      this.enrollments = await this.projectsService.getEnrollments();
      if (this.selectedAddOnLead?.id === lead.id) {
        this.selectedAddOnLead = this.enrollments.find(item => item.id === lead.id) || null;
      }
      this.stepAddonMessage = 'The pending request was cancelled. Those steps are available for a new selection.';
    } catch (error) {
      this.stepAddonError = true;
      this.stepAddonMessage = error instanceof Error ? error.message : 'Could not cancel the extra-step request.';
    } finally {
      this.savingAddOnPayments.delete(key);
    }
  }
  private enrollmentForProject(project: SurpriseProject): EnrollmentLead | undefined {
    return this.enrollments.find(lead => lead.id === project.enrollmentId || (!!project.ownerEmail && lead.email.trim().toLowerCase() === project.ownerEmail.trim().toLowerCase()));
  }
  projectEmail(project: SurpriseProject): string { return project.ownerEmail || this.enrollmentForProject(project)?.email || ''; }
  projectPhone(project: SurpriseProject): string { return project.contactPhone || this.enrollmentForProject(project)?.phone || ''; }
  addField(plan: PlanConfig): void { plan.fields = [...plan.fields, { key: `field_${Date.now()}`, label: '', type: 'text', required: false }]; }
  removeField(plan: PlanConfig, key: string): void { plan.fields = plan.fields.filter(field => field.key !== key); }
  async savePlanSettings(): Promise<void> {
    this.savingPlans = true; this.planMessage = '';
    try {
      for (const plan of this.plans) {
        plan.price = Math.max(0, Number(plan.price) || 0);
        plan.maxSteps = plan.id === 'pro-premium' ? this.maxAvailableSteps : getPlanStepLimit(plan) - 1;
        plan.fields = plan.fields.filter(field => field.label.trim()).map(field => ({ ...field, key: field.key || field.label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_') }));
      }
      await this.projectsService.savePlans(this.plans); this.planMessage = 'Plan settings saved.';
    } catch (error) { this.planMessage = error instanceof Error ? error.message : 'Could not save plan settings.'; }
    finally { this.savingPlans = false; }
  }
  async savePaymentAmount(lead: EnrollmentLead): Promise<void> {
    const amount = this.paymentAmountInput(lead);
    if (!isValidPlanReceivedAmount(amount)) {
      this.paymentActionError = true;
      this.paymentActionMessage = 'Enter a non-negative amount with up to two decimal places.';
      return;
    }
    await this.updatePayment(lead, true, amount);
  }

  async togglePayment(lead: EnrollmentLead): Promise<void> {
    if (lead.paymentDone) await this.updatePayment(lead, false);
    else await this.savePaymentAmount(lead);
  }

  private async updatePayment(lead: EnrollmentLead, approved: boolean, amount?: number): Promise<void> {
    if (this.savingPayments.has(lead.id)) return;
    this.savingPayments.add(lead.id);
    this.paymentActionError = false;
    this.paymentActionMessage = '';
    try {
      const saved = await this.projectsService.setPaymentStatus(lead.id, approved, amount);
      // The live listener normally supplies the updated record before the save completes.
      this.enrollments = this.enrollments.map(item => item === lead ? saved : item);
      if (this.selectedAddOnLead === lead) this.selectedAddOnLead = saved;
      delete this.paymentDrafts[lead.id];
      this.leadPage = Math.min(this.leadPage, this.leadPageCount);
      const received = this.planReceivedAmount(saved);
      this.paymentActionMessage = approved
        ? received === 0
          ? `Complimentary access approved for ${lead.name}. ₹0 collected.`
          : `Payment saved for ${lead.name}. ₹${received.toLocaleString('en-IN', { maximumFractionDigits: 2 })} received.`
        : `Payment marked pending for ${lead.name}.`;
    } catch (error) {
      this.paymentActionError = true;
      this.paymentActionMessage = error instanceof Error ? error.message : 'Could not save the payment.';
    } finally {
      this.savingPayments.delete(lead.id);
    }
  }
}