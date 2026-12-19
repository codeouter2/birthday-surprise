import { BIRTHDAY_CONFIG } from '../config';
export const STEP_CONFIG_KEYS = ['step1Passcode', 'step2Greeting', 'step3Balloons', 'step4Bouquet', 'step5Cake', 'step6Moments', 'step7Letter', 'step8Proposal', 'step9Coupons', 'step10Gallery', 'step11Scratch', 'step12Puzzle'] as const;
import { Injectable } from '@angular/core';
import { ref, set, get, push, onValue, remove, runTransaction } from 'firebase/database';
import { rtdb, auth, storage } from '../core/firebase.client';
import { ref as storageRef, getBlob } from 'firebase/storage';
import { supabase, SUPABASE_STORAGE_BUCKET } from '../core/supabase.client';

export interface StepDefinition {
  id: string;        // e.g., 'step1', 'step2', 'step3'
  label: string;     // e.g., 'Step 1', 'Step 2'
  title: string;     // e.g., 'Passcode Vault'
  icon: string;
}

export const STEP_REGISTRY: StepDefinition[] = [
  { id: 'step1', label: 'Step 1', title: 'Passcode Vault', icon: '🔐' },
  { id: 'step2', label: 'Step 2', title: 'Birthday Greeting', icon: '🥂' },
  { id: 'step3', label: 'Step 3', title: 'Balloons', icon: '🎈' },
  { id: 'step4', label: 'Step 4', title: 'Bouquet', icon: '💐' },
  { id: 'step5', label: 'Step 5', title: 'Cake', icon: '🎂' },
  { id: 'step6', label: 'Step 6', title: 'Moments', icon: '📸' },
  { id: 'step7', label: 'Step 7', title: 'Love Letter', icon: '💌' },
  { id: 'step8', label: 'Step 8', title: 'Proposal', icon: '💍' },
  { id: 'step9', label: 'Step 9', title: 'Coupons', icon: '🎟️' },
  { id: 'step10', label: 'Step 10', title: 'Gallery', icon: '🖼️' },
  { id: 'step11', label: 'Step 11', title: 'Scratch Picture', icon: '🎁' },
  { id: 'step12', label: 'Step 12', title: 'Picture Puzzle', icon: '🧩' }
];

export interface Step1Payload {
  backgroundMusicUrl?: string;
  enabled: boolean;
  pinEnabled: boolean;
  passcodeEnabled: boolean;
  title: string;
  subtitle: string;
  pinTabLabel: string;
  secretCodeTabLabel: string;
  pinHint: string;
  correctPin: string;
  correctPasscode: string;
  placeholder: string;
  buttonText: string;
  pinErrorMessage: string;
  errorMessage: string;
}

export interface GenericStepPayload {
  enabled: boolean;
  heading: string;
  message: string;
  buttonText: string;
}

export interface SurpriseProject {
  uniqueId: string;
  storageProjectId?: string;
  active?: boolean;
  readonly name: string;
  recipientNameRequest?: {
    requestedName: string;
    requestedAt: number;
    status: 'pending' | 'approved';
    approvedAt?: number;
  };
  age: number;
  createdAt: number;
  updatedAt: number;
  steps: Record<string, Record<string, unknown>>;
  selectedStepIds?: string[];
  enrollmentId?: string;
  ownerEmail?: string;
  planId?: PlanConfig['id'];
  contactName?: string;
  contactPhone?: string;
  isManual?: boolean;
}

export interface PaymentSettings {
  upiId: string;
  payeeName: string;
}

export const PAYMENT_SCREENSHOT_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const PAYMENT_SCREENSHOT_MAX_BYTES = 5 * 1024 * 1024;

export function validatePaymentScreenshot(file: File): void {
  if (!PAYMENT_SCREENSHOT_TYPES.includes(file.type) || file.size === 0 || file.size > PAYMENT_SCREENSHOT_MAX_BYTES) {
    throw new Error('Choose a JPG, PNG or WebP screenshot up to 5 MB.');
  }
}

export interface PlanField { key: string; label: string; type: 'text' | 'email' | 'tel' | 'number'; required: boolean; }
export interface PlanConfig {
  id: 'premium' | 'pro-premium'; name: string; price: number; duration: string;
  maxSteps: number; description: string; fields: PlanField[];
}

export interface EnrollmentLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  plan: 'premium' | 'pro-premium';
  price: number;
  submittedAt: number;
  customFields?: Record<string, string>;
  paymentDone?: boolean;
  paymentScreenshotPath?: string;
  receivedAmount?: number;
  totalPaidAmount?: number;
  stepAddOnRevenue?: number;
  paymentApprovedAt?: number;
  isManual?: boolean;
  stepAddOns?: Record<string, StepAddOnRequest>;
}

export interface StepAddOnRequest {
  stepId: string;
  amount: number;
  receivedAmount?: number;
  status: 'pending' | 'paid';
  requestedAt: number;
  requestId?: string;
  paidAt?: number;
}

export interface StepAddOnGroup {
  id: string;
  stepIds: string[];
  amount: number;
  receivedAmount?: number;
  status: 'pending' | 'paid';
  requestedAt: number;
}

export function isValidPlanReceivedAmount(amount: unknown): amount is number {
  return typeof amount === 'number' && Number.isFinite(amount) && amount >= 0 &&
    Number.isSafeInteger(Math.round(amount * 100)) && Math.round(amount * 100) / 100 === amount;
}

export function getEnrollmentPlanAmount(lead: Pick<EnrollmentLead, 'price' | 'receivedAmount'>): number {
  if (isValidPlanReceivedAmount(lead.receivedAmount)) return lead.receivedAmount;
  const price = Number(lead.price);
  return Number.isFinite(price) && price >= 0 ? price : 0;
}

export function getStepAddOnReceivedAmount(addOn: StepAddOnRequest): number {
  return isValidPlanReceivedAmount(addOn.receivedAmount) ? addOn.receivedAmount : Number(addOn.amount) || 50;
}

export function getEnrollmentAddOnRevenue(lead: Pick<EnrollmentLead, 'stepAddOns'>): number {
  const total = Object.values(lead.stepAddOns || {})
    .filter(addOn => addOn.status === 'paid')
    .reduce((sum, addOn) => sum + getStepAddOnReceivedAmount(addOn), 0);
  return Math.round(total * 100) / 100;
}
export function getEnrollmentTotalPaid(lead: Pick<EnrollmentLead, 'price' | 'receivedAmount' | 'paymentDone' | 'stepAddOns'>): number {
  const planAmount = lead.paymentDone === true ? getEnrollmentPlanAmount(lead) : 0;
  return Math.round((planAmount + getEnrollmentAddOnRevenue(lead)) * 100) / 100;
}
export const DEFAULT_PLANS: PlanConfig[] = [
  { id: 'premium', name: 'Premium', price: 199, duration: '1 month', maxSteps: 7, description: 'A thoughtful surprise with seven selectable steps and the included passcode vault.', fields: [] },
  { id: 'pro-premium', name: 'Pro Premium', price: 499, duration: 'Lifetime', maxSteps: STEP_REGISTRY.length, description: 'Every surprise step with lifetime access.', fields: [] }
];

export function getPlanStepLimit(plan: Pick<PlanConfig, 'id' | 'maxSteps'> | null | undefined, paidAddOns = 0): number {
  if (!plan) return 1;
  if (plan.id === 'pro-premium') return STEP_REGISTRY.length;
  const selectableSteps = Math.max(1, Math.floor(Number(plan.maxSteps) || 1));
  return Math.min(STEP_REGISTRY.length, 1 + selectableSteps + Math.max(0, Math.floor(paidAddOns)));
}
@Injectable({
  providedIn: 'root'
})
export class SurpriseRtdbService {
  private cleanId(id: string): string {
    return (id || 'default_surprise')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  generateUniqueId(name: string): string {
    const slug = this.cleanId(name) || 'surprise';
    const rand = Math.random().toString(36).substring(2, 8);
    return `${slug}_${rand}`;
  }

  getDefaultStep1(name: string): Step1Payload {
    const { birthdayPin, ...config } = BIRTHDAY_CONFIG.step1Passcode;
    return {
      ...config,
      backgroundMusicUrl: BIRTHDAY_CONFIG.audio.backgroundMusicUrl,
      enabled: true,
      pinEnabled: true,
      passcodeEnabled: true,
      title: `${name}’s Birthday Vault`,
      correctPin: birthdayPin
    };
  }

  getDefaultStepData(stepId: string, name: string, age: number): Record<string, unknown> {
    if (stepId === 'step1') return { ...this.getDefaultStep1(name) };
    const index = STEP_REGISTRY.findIndex(step => step.id === stepId);
    if (index < 0) throw new Error('Unknown step');
    const data: Record<string, unknown> = JSON.parse(JSON.stringify(BIRTHDAY_CONFIG[STEP_CONFIG_KEYS[index]]));
    data['enabled'] = true;
    if (stepId === 'step2') {
      data['displayFirstName'] = name;
      data['displaySecondLine'] = '';
    }
    if (stepId === 'step5') data['celebrationTitle'] = `Happy Birthday, ${name}! 🎉`;
    if (stepId === 'step8') {
      data['boyName'] = '';
      data['girlName'] = name;
    }
    if (stepId === 'step10') {
      data['badgeText'] = `🎂 Happy ${age}th Birthday ${name} 🎂`;
      data['senderName'] = '';
      data['memoriesTitle'] = 'Our Memories Together';
    }
    return data;
  }

  async createProject(name: string, age: number, options: { selectedStepIds?: string[]; enrollmentId?: string; ownerEmail?: string; planId?: PlanConfig['id']; contactName?: string; contactPhone?: string; isManual?: boolean } = {}): Promise<SurpriseProject> {
    const recipientName = name.trim();
    if (!recipientName) throw new Error('Enter the name of the person this surprise is for.');
    const uniqueId = this.generateUniqueId(recipientName);
    const now = Date.now();
    const steps: Record<string, Record<string, unknown>> = {};

    const selectedStepIds = options.selectedStepIds?.length ? [...new Set(options.selectedStepIds)] : STEP_REGISTRY.map(step => step.id);
    if (!selectedStepIds.includes('step1') || selectedStepIds.some(id => !STEP_REGISTRY.some(step => step.id === id))) {
      throw new Error('Choose valid surprise steps and keep the included passcode vault.');
    }
    if (options.planId) {
      const plan = (await this.getPlans()).find(item => item.id === options.planId);
      const limit = getPlanStepLimit(plan);
      if (selectedStepIds.length > limit) throw new Error(`Your plan allows up to ${limit - 1} additional steps plus the included vault.`);
    }
    for (const def of STEP_REGISTRY) {
      steps[def.id] = { ...this.getDefaultStepData(def.id, recipientName, age), enabled: selectedStepIds.includes(def.id) };
    }

    const project: SurpriseProject = {
      uniqueId,
      name: recipientName,
      active: true,
      age: Number(age),
      createdAt: now,
      updatedAt: now,
      steps,
      selectedStepIds,
      ...(options.planId ? { planId: options.planId } : {}),
      ...(options.contactName != null && String(options.contactName).trim()
        ? { contactName: String(options.contactName).trim() }
        : {}),
      ...(options.contactPhone != null && String(options.contactPhone).trim()
        ? { contactPhone: String(options.contactPhone).trim() }
        : {}),
      ...(options.isManual ? { isManual: true } : {}),
      ...(options.enrollmentId ? { enrollmentId: options.enrollmentId } : {}),
      ...(options.ownerEmail != null && String(options.ownerEmail).trim()
        ? { ownerEmail: String(options.ownerEmail).trim().toLowerCase() }
        : {})
    };

    await set(ref(rtdb, `projects/${uniqueId}`), project);
    return project;
  }

  async requestRecipientName(uniqueId: string, name: string): Promise<void> {
    const requestedName = name.trim();
    if (!requestedName) throw new Error('Enter the new recipient name.');
    const record = await this.getProjectRecord(uniqueId);
    if (!record) throw new Error('Surprise setup not found.');
    const projectRef = ref(rtdb, 'projects/' + record.key);
    if (!(await get(projectRef)).exists()) throw new Error('Surprise setup not found.');
    const result = await runTransaction(projectRef, (project: SurpriseProject | null) => {
      if (!project) return null;
      if (project.uniqueId !== record.project.uniqueId) return;
      if (project.recipientNameRequest || project.name === requestedName) return;
      return {
        ...project,
        recipientNameRequest: { requestedName, requestedAt: Date.now(), status: 'pending' },
        updatedAt: Date.now()
      };
    }, { applyLocally: false });
    if (!result.snapshot.exists()) throw new Error('Surprise setup not found.');
    if (!result.committed) throw new Error('Name change is unavailable. You can only submit one request for a different name.');
  }

  async changeRecipientName(uniqueId: string, name: string, approveRequest = false): Promise<void> {
    if (!auth.currentUser) throw new Error('Admin sign-in is required.');
    const newName = name.trim();
    if (!approveRequest && !newName) throw new Error('Enter the recipient name.');
    const record = await this.getProjectRecord(uniqueId);
    if (!record) throw new Error('Surprise setup not found.');
    const projectRef = ref(rtdb, 'projects/' + record.key);
    if (!(await get(projectRef)).exists()) throw new Error('Surprise setup not found.');
    const result = await runTransaction(projectRef, (project: SurpriseProject | null) => {
      if (!project) return null;
      if (project.uniqueId !== record.project.uniqueId) return;
      const request = project.recipientNameRequest;
      if (approveRequest && request?.status !== 'pending') return;
      const recipientName = approveRequest ? request!.requestedName : newName;
      const steps = { ...project.steps };
      for (const step of STEP_REGISTRY) {
        const saved = steps[step.id];
        if (!saved) continue;
        const previousDefaults = this.getDefaultStepData(step.id, project.name, project.age);
        const nextDefaults = this.getDefaultStepData(step.id, recipientName, project.age);
        const updated = { ...saved };
        for (const key of Object.keys(nextDefaults)) {
          if (previousDefaults[key] !== nextDefaults[key] && typeof previousDefaults[key] === 'string' && saved[key] === previousDefaults[key]) {
            updated[key] = nextDefaults[key];
          }
        }
        steps[step.id] = updated;
      }
      return {
        ...project,
        name: recipientName,
        uniqueId: recipientName === project.name ? project.uniqueId : this.generateUniqueId(recipientName),
        storageProjectId: record.key,
        steps,
        updatedAt: Date.now(),
        ...(approveRequest ? { recipientNameRequest: { ...request, status: 'approved', approvedAt: Date.now() } } : {})
      };
    }, { applyLocally: false });
    if (!result.snapshot.exists()) throw new Error('Surprise setup not found.');
    if (!result.committed) {
      if (approveRequest && result.snapshot.val().recipientNameRequest?.status === 'approved') return;
      throw new Error(approveRequest ? 'No pending name change request was found.' : 'Could not update the recipient name.');
    }
  }

  async setProjectActive(uniqueId: string, active: boolean): Promise<void> {
    if (!auth.currentUser) throw new Error('Admin sign-in is required.');
    const record = await this.getProjectRecord(uniqueId);
    if (!record) throw new Error('Surprise setup not found.');
    const result = await runTransaction(ref(rtdb, 'projects/' + record.key), (project: SurpriseProject | null) => {
      if (!project) return null;
      if (project.uniqueId !== record.project.uniqueId) return;
      return { ...project, active, updatedAt: Date.now() };
    }, { applyLocally: false });
    if (!result.committed || !result.snapshot.exists()) throw new Error('Could not update surprise status. Reopen the project and try again.');
  }

  private async getProjectRecord(uniqueId: string): Promise<{ key: string; project: SurpriseProject } | null> {
    const id = this.cleanId(uniqueId);
    const direct = await get(ref(rtdb, 'projects/' + id));
    if (direct.exists()) {
      const project = direct.val() as SurpriseProject;
      if (project.uniqueId === id) return { key: id, project: { ...project, storageProjectId: id } };
    }
    const project = (await this.getProjects()).find(item => item.uniqueId === id);
    if (!project?.storageProjectId) return null;
    return { key: project.storageProjectId, project };
  }

  async getProject(uniqueId: string): Promise<SurpriseProject | null> {
    return (await this.getProjectRecord(uniqueId))?.project ?? null;
  }

  watchProject(storageProjectId: string, onChange: (project: SurpriseProject | null) => void): () => void {
    const key = this.cleanId(storageProjectId);
    return onValue(ref(rtdb, 'projects/' + key), snapshot => {
      onChange(snapshot.exists() ? { ...snapshot.val(), storageProjectId: key } as SurpriseProject : null);
    });
  }

  async getProjects(): Promise<SurpriseProject[]> {
    const snap = await get(ref(rtdb, 'projects'));
    if (!snap.exists()) return [];
    const projects = snap.val() as Record<string, SurpriseProject>;
    return Object.entries(projects)
      .map(([key, project]) => ({ ...project, storageProjectId: key }))
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async getProjectForEnrollment(enrollment: EnrollmentLead): Promise<SurpriseProject | null> {
    const projects = await this.getProjects();
    return projects.find(project => project.enrollmentId === enrollment.id || (
      project.ownerEmail?.trim().toLowerCase() === enrollment.email.trim().toLowerCase()
    )) || null;
  }

  async getProjectStepLimit(project: SurpriseProject): Promise<number> {
    const enrollment = (await this.getEnrollments()).find(item => item.id === project.enrollmentId ||
      (!!project.ownerEmail && item.email.trim().toLowerCase() === project.ownerEmail.trim().toLowerCase()));
    const planId = project.planId || enrollment?.plan;
    if (planId === 'pro-premium') return STEP_REGISTRY.length;
    const plan = (await this.getPlans()).find(item => item.id === planId);
    if (!plan) return Math.max(1, Math.min(STEP_REGISTRY.length, project.selectedStepIds?.length || STEP_REGISTRY.length));
    const paidAddOns = Object.values(enrollment?.stepAddOns || {}).filter(addOn => addOn.status === 'paid').length;
    return getPlanStepLimit(plan, paidAddOns);
  }

  async getStepAddOnGroups(uniqueId: string): Promise<StepAddOnGroup[]> {
    const project = await this.getProject(this.cleanId(uniqueId));
    if (!project) return [];
    const lead = (await this.getEnrollments()).find(item => item.id === project.enrollmentId ||
      (!!project.ownerEmail && item.email.trim().toLowerCase() === project.ownerEmail.trim().toLowerCase()));
    return this.groupStepAddOns(lead?.stepAddOns || {});
  }

  getEnrollmentStepAddOnGroups(lead: EnrollmentLead): StepAddOnGroup[] {
    return this.groupStepAddOns(lead.stepAddOns || {});
  }

  async saveStepAddOnRequest(uniqueId: string, requestedStepIds: string[], requestId?: string): Promise<StepAddOnGroup | null> {
    const project = await this.getProject(this.cleanId(uniqueId));
    if (!project) throw new Error('Surprise setup not found.');
    const enrollments = await this.getEnrollments();
    const lead = enrollments.find(item => item.id === project.enrollmentId ||
      (!!project.ownerEmail && item.email.trim().toLowerCase() === project.ownerEmail.trim().toLowerCase()));
    if (!lead) throw new Error('This surprise is not linked to a plan request. Contact the admin to add steps.');
    const pending = this.groupStepAddOns(lead.stepAddOns || {}).find(group => group.status === 'pending');
    const activeId = requestId || pending?.id;
    const cleanedIds = [...new Set(requestedStepIds)].filter(id => STEP_REGISTRY.some(step => step.id === id));
    if (cleanedIds.some(id => project.selectedStepIds?.includes(id))) throw new Error('Remove selected steps from the add-on request first.');

    const childRef = ref(rtdb, `enrollments/${lead.id}/stepAddOns`);
    if (activeId) {
      const oldGroup = this.groupStepAddOns(lead.stepAddOns || {}).find(group => group.id === activeId && group.status === 'pending');
      if (!oldGroup) throw new Error('This step request is no longer pending.');
      if (cleanedIds.length === 0) {
        for (const id of oldGroup.stepIds) await remove(ref(rtdb, `enrollments/${lead.id}/stepAddOns/${id}`));
        return null;
      }
    } else {
      const limit = await this.getProjectStepLimit(project);
      if ((project.selectedStepIds?.length || 1) < limit) throw new Error('You can still add steps included in your plan.');
      if (cleanedIds.length === 0) throw new Error('Select at least one extra step.');
    }

    const existingPendingIds = activeId
      ? this.groupStepAddOns(lead.stepAddOns || {}).find(group => group.id === activeId)?.stepIds || []
      : [];
    const existingAdditionalIds = Object.values(lead.stepAddOns || {}).filter(item => item.status === 'paid').map(item => item.stepId);
    const limit = await this.getProjectStepLimit(project);
    if (cleanedIds.some(id => existingAdditionalIds.includes(id))) throw new Error('One of those steps is already unlocked.');
    if ((project.selectedStepIds?.length || 1) + cleanedIds.length > STEP_REGISTRY.length) throw new Error('You selected more steps than this surprise has available.');
    if (cleanedIds.length > STEP_REGISTRY.length - limit) throw new Error('This request includes more steps than the surprise can offer.');

    const id = activeId || push(childRef).key;
    if (!id) throw new Error('Could not create a step payment request.');
    for (const oldId of existingPendingIds) {
      if (!cleanedIds.includes(oldId)) await remove(ref(rtdb, `enrollments/${lead.id}/stepAddOns/${oldId}`));
    }
    const requestedAt = pending?.requestedAt || Date.now();
    for (const stepId of cleanedIds) {
      const request: StepAddOnRequest = { stepId, requestId: id, amount: 50, status: 'pending', requestedAt };
      await set(ref(rtdb, `enrollments/${lead.id}/stepAddOns/${stepId}`), request);
    }
    return { id, stepIds: cleanedIds, amount: cleanedIds.length * 50, status: 'pending', requestedAt };
  }

  async approveStepAddOn(enrollmentId: string, requestId: string, receivedAmount?: number): Promise<void> {
    if (receivedAmount !== undefined && !isValidPlanReceivedAmount(receivedAmount)) {
      throw new Error('Enter a valid amount received, including 0 for complimentary extra steps.');
    }
    const paidAt = Date.now();
    const lead = await this.updateEnrollmentPayment(enrollmentId, current => {
      const group = this.groupStepAddOns(current.stepAddOns || {}).find(item => item.id === requestId);
      if (!group) throw new Error('Step payment request not found.');
      const stepAddOns = { ...current.stepAddOns };
      const entries = Object.entries(stepAddOns).filter(([key, addOn]) =>
        (addOn.requestId || `legacy-${addOn.stepId || key}`) === requestId
      );
      if (!entries.length) throw new Error('Step payment request not found.');

      // Store the group amount across its individual steps, rounding in paise.
      const totalPaise = Math.round((receivedAmount ?? group.receivedAmount ?? group.amount) * 100);
      const perStep = Math.floor(totalPaise / entries.length);
      const remainder = totalPaise % entries.length;
      entries.forEach(([key, addOn], index) => {
        stepAddOns[key] = {
          ...addOn,
          receivedAmount: (perStep + (index < remainder ? 1 : 0)) / 100,
          status: 'paid',
          paidAt: addOn.paidAt ?? paidAt
        };
      });
      return { ...current, stepAddOns };
    });
    const group = this.groupStepAddOns(lead.stepAddOns || {}).find(item => item.id === requestId)!;
    const project = await this.getProjectForEnrollment(lead);
    if (!project) return;
    const selected = project.selectedStepIds?.length
      ? [...project.selectedStepIds]
      : STEP_REGISTRY.filter(step => (!['step11', 'step12'].includes(step.id) || !!project.steps?.[step.id]) && project.steps?.[step.id]?.['enabled'] !== false).map(step => step.id);
    const next = [...selected, ...group.stepIds.filter(id => !selected.includes(id))];
    if (next.length > selected.length) await this.saveProjectSteps(project.uniqueId, next);
  }

  async reopenPaidStepAddOn(enrollmentId: string, requestId: string): Promise<void> {
    const lead = await this.updateEnrollmentPayment(enrollmentId, current => {
      const group = this.groupStepAddOns(current.stepAddOns || {}).find(item => item.id === requestId);
      if (!group || group.status !== 'paid') throw new Error('Paid step request not found.');
      const stepAddOns = { ...current.stepAddOns };
      for (const [key, addOn] of Object.entries(stepAddOns)) {
        if (group.stepIds.includes(addOn.stepId || key)) {
          const { paidAt, ...request } = addOn;
          stepAddOns[key] = { ...request, status: 'pending' };
        }
      }
      return { ...current, stepAddOns };
    });
    const group = this.groupStepAddOns(lead.stepAddOns || {}).find(item => item.id === requestId)!;
    const project = await this.getProjectForEnrollment(lead);
    if (project) {
      const selected = project.selectedStepIds?.length
        ? project.selectedStepIds
        : STEP_REGISTRY.filter(step => (!['step11', 'step12'].includes(step.id) || !!project.steps?.[step.id]) && project.steps?.[step.id]?.['enabled'] !== false).map(step => step.id);
      const next = selected.filter(stepId => !group.stepIds.includes(stepId));
      if (!next.includes('step1')) next.unshift('step1');
      if (next.length !== selected.length) await this.saveProjectSteps(project.uniqueId, next);
    }
  }

  async cancelPendingStepAddOn(enrollmentId: string, requestId: string): Promise<void> {
    const lead = (await this.getEnrollments()).find(item => item.id === enrollmentId);
    const group = this.groupStepAddOns(lead?.stepAddOns || {}).find(item => item.id === requestId);
    if (!lead || !group || group.status !== 'pending') throw new Error('Pending step request not found.');
    for (const stepId of group.stepIds) {
      await remove(ref(rtdb, 'enrollments/' + enrollmentId + '/stepAddOns/' + stepId));
    }
    const project = await this.getProjectForEnrollment(lead);
    if (project) {
      const selected = project.selectedStepIds?.length
        ? project.selectedStepIds
        : STEP_REGISTRY.filter(step => (!['step11', 'step12'].includes(step.id) || !!project.steps?.[step.id]) && project.steps?.[step.id]?.['enabled'] !== false).map(step => step.id);
      await this.saveProjectSteps(project.uniqueId, selected.includes('step1') ? selected : ['step1', ...selected]);
    }
  }

  private groupStepAddOns(requests: Record<string, StepAddOnRequest>): StepAddOnGroup[] {
    const groups = new Map<string, StepAddOnGroup>();
    for (const [key, request] of Object.entries(requests)) {
      const id = request.requestId || `legacy-${request.stepId || key}`;
      const group = groups.get(id) || { id, stepIds: [], amount: 0, status: request.status, requestedAt: request.requestedAt || 0 };
      const stepId = request.stepId || key;
      if (!group.stepIds.includes(stepId)) {
        group.stepIds.push(stepId);
        group.amount += Number(request.amount) || 50;
        group.receivedAmount = Math.round(((group.receivedAmount ?? 0) + getStepAddOnReceivedAmount(request)) * 100) / 100;
      }
      if (request.status === 'pending') group.status = 'pending';
      group.requestedAt = Math.min(group.requestedAt || request.requestedAt, request.requestedAt || group.requestedAt);
      groups.set(id, group);
    }
    return [...groups.values()].sort((a, b) => a.requestedAt - b.requestedAt);
  }

  async saveProjectSteps(uniqueId: string, stepIds: string[]): Promise<void> {
    const record = await this.getProjectRecord(uniqueId);
    if (!record) throw new Error('Project not found.');
    const selected = [...new Set(stepIds)];
    if (!selected.includes('step1')) throw new Error('Step 1 must stay included.');
    if (selected.some(stepId => !STEP_REGISTRY.some(step => step.id === stepId))) throw new Error('Invalid step selection.');
    const limit = await this.getProjectStepLimit(record.project);
    if (selected.length > limit) throw new Error('Your plan allows up to ' + limit + ' steps.');
    const result = await runTransaction(ref(rtdb, 'projects/' + record.key), (project: SurpriseProject | null) => {
      if (!project) return null;
      if (project.uniqueId !== record.project.uniqueId) return;
      const steps = { ...project.steps };
      for (const step of STEP_REGISTRY) {
        steps[step.id] = { ...steps[step.id], enabled: selected.includes(step.id) };
      }
      return { ...project, selectedStepIds: selected, steps, updatedAt: Date.now() };
    }, { applyLocally: false });
    if (!result.committed || !result.snapshot.exists()) throw new Error('Project changed. Reopen your surprise setup.');
  }

  async getPaymentSettings(): Promise<PaymentSettings> {
    const snapshot = await get(ref(rtdb, 'paymentSettings'));
    const value = snapshot.val();
    return { upiId: String(value?.upiId || ''), payeeName: String(value?.payeeName || '') };
  }

  async savePaymentSettings(settings: PaymentSettings): Promise<void> {
    if (!auth.currentUser) throw new Error('Admin sign-in is required.');
    const upiId = settings.upiId.trim();
    const payeeName = settings.payeeName.trim();
    if (!/^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(upiId) || !payeeName) {
      throw new Error('Enter a valid UPI ID and payee name.');
    }
    await set(ref(rtdb, 'paymentSettings'), { upiId, payeeName });
  }

  async loadPaymentScreenshot(path: string): Promise<Blob> {
    if (!auth.currentUser) throw new Error('Admin sign-in is required.');
    const inSupabase = path.startsWith('supabase:');
    const objectPath = inSupabase ? path.slice('supabase:'.length) : path;
    if (!/^payment-receipts\/[A-Za-z0-9_-]+\/receipt(?:-[A-Za-z0-9_-]+)?\.(jpg|png|webp)$/.test(objectPath)) {
      throw new Error('Invalid payment screenshot reference.');
    }

    if (!inSupabase) return getBlob(storageRef(storage, objectPath), PAYMENT_SCREENSHOT_MAX_BYTES);

    const { data, error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).download(objectPath);
    if (error || !data) {
      throw new Error('Could not load payment screenshot: ' + (error?.message || 'File not found.'));
    }
    return data;
  }

  async findEnrollmentForPayment(emailInput: string, phoneInput: string): Promise<EnrollmentLead | null> {
    const email = emailInput.trim().toLowerCase();
    const phone = phoneInput.replace(/\D/g, '');
    const enrollments = await this.getEnrollments();
    const byEmail = enrollments.find(lead => lead.email.trim().toLowerCase() === email);
    const byPhone = enrollments.find(lead => lead.phone.replace(/\D/g, '') === phone);
    if (!byEmail && !byPhone) return null;
    if (!byEmail || !byPhone || byEmail.id !== byPhone.id) {
      throw new Error('Email and phone number must match the same saved plan request.');
    }
    return byEmail;
  }

  private async uploadPaymentScreenshot(enrollmentId: string, screenshot: File): Promise<string> {
    validatePaymentScreenshot(screenshot);
    const extension = screenshot.type === 'image/jpeg' ? 'jpg' : screenshot.type === 'image/webp' ? 'webp' : 'png';
    const receiptId = push(ref(rtdb, 'enrollments/' + enrollmentId)).key;
    if (!receiptId) throw new Error('Could not create payment screenshot reference.');
    const path = 'payment-receipts/' + enrollmentId + '/receipt-' + receiptId + '.' + extension;
    const { error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).upload(path, screenshot, {
      contentType: screenshot.type,
      cacheControl: '0',
      upsert: false
    });
    if (error) throw new Error('Could not upload payment screenshot: ' + error.message);
    return 'supabase:' + path;
  }

  private async removePaymentScreenshot(path: string): Promise<void> {
    if (!path.startsWith('supabase:')) return;
    await supabase.storage.from(SUPABASE_STORAGE_BUCKET).remove([path.slice('supabase:'.length)]);
  }

  async submitExistingPaymentScreenshot(email: string, phone: string, enrollmentId: string, screenshot: File): Promise<void> {
    const lead = await this.findEnrollmentForPayment(email, phone);
    if (!lead || lead.id !== enrollmentId) throw new Error('Saved plan request not found.');
    if (lead.paymentDone || lead.paymentScreenshotPath) throw new Error('Payment has already been submitted or approved.');
    const path = await this.uploadPaymentScreenshot(lead.id, screenshot);
    try {
      const result = await runTransaction(ref(rtdb, 'enrollments/' + lead.id), value => {
        if (!value) return null;
        if (value.paymentDone || value.paymentScreenshotPath ||
          value.email.trim().toLowerCase() !== lead.email.trim().toLowerCase() ||
          value.phone.replace(/\D/g, '') !== lead.phone.replace(/\D/g, '')) return;
        return { ...value, paymentScreenshotPath: path };
      }, { applyLocally: false });
      if (!result.committed || !result.snapshot.exists()) throw new Error('Payment request changed. Check your contact details again.');
    } catch (error) {
      await this.removePaymentScreenshot(path).catch(() => undefined);
      throw error;
    }
  }

  async validateNewEnrollment(emailInput: string, phoneInput: string): Promise<void> {
    const email = emailInput.trim().toLowerCase();
    const phone = phoneInput.replace(/\D/g, '');
    const existing = await this.getEnrollments();
    if (existing.some(item => item.email.trim().toLowerCase() === email)) {
      throw new Error('This email already has a plan request. Use a different email.');
    }
    if (existing.some(item => item.phone.replace(/\D/g, '') === phone)) {
      throw new Error('This phone number already has a plan request. Use a different number.');
    }
  }

  async createEnrollment(lead: Omit<EnrollmentLead, 'id' | 'submittedAt' | 'paymentApprovedAt' | 'paymentScreenshotPath'>, screenshot?: File): Promise<string> {
    const email = lead.email.trim().toLowerCase();
    const phoneInput = lead.phone.trim();
    const phone = phoneInput.replace(/\D/g, '');
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email) || email.includes('..')) {
      throw new Error('Enter a valid email address, such as name@example.com.');
    }
    if (!/^\+?[0-9 ()-]+$/.test(phoneInput) || phone.length < 10 || phone.length > 15) {
      throw new Error('Enter a valid phone number with 10 to 15 digits.');
    }
    await this.validateNewEnrollment(email, phoneInput);
    if (!lead.isManual && !screenshot) throw new Error('Upload your payment screenshot.');
    const enrollmentRef = push(ref(rtdb, 'enrollments'));
    if (!enrollmentRef.key) throw new Error('Could not create enrollment record.');
    const paymentScreenshotPath = screenshot ? await this.uploadPaymentScreenshot(enrollmentRef.key, screenshot) : undefined;
    const paymentDone = lead.paymentDone === true;
    const record = {
      ...lead, email, phone, paymentDone,
      ...(paymentScreenshotPath ? { paymentScreenshotPath } : {}),
      ...(paymentDone ? { receivedAmount: getEnrollmentPlanAmount(lead) } : {}),
      paymentApprovedAt: paymentDone ? Date.now() : null,
      isManual: lead.isManual === true,
      submittedAt: Date.now()
    };
    try {
      await set(enrollmentRef, {
        ...record,
        stepAddOnRevenue: getEnrollmentAddOnRevenue(record),
        totalPaidAmount: getEnrollmentTotalPaid(record)
      });
    } catch (error) {
      if (paymentScreenshotPath) {
        await this.removePaymentScreenshot(paymentScreenshotPath).catch(() => undefined);
      }
      throw error;
    }
    return enrollmentRef.key;
  }

  async getEnrollments(): Promise<EnrollmentLead[]> {
    const snap = await get(ref(rtdb, 'enrollments'));
    if (!snap.exists()) return [];
    const enrollments = snap.val() as Record<string, Omit<EnrollmentLead, 'id'>>;
    return Object.entries(enrollments)
      .map(([id, lead]) => ({ id, ...lead }))
      .sort((a, b) => b.submittedAt - a.submittedAt);
  }

  watchEnrollments(onChange: (enrollments: EnrollmentLead[]) => void): () => void {
    return onValue(ref(rtdb, 'enrollments'), snapshot => {
      if (!snapshot.exists()) { onChange([]); return; }
      const records = snapshot.val() as Record<string, Omit<EnrollmentLead, 'id'>>;
      onChange(Object.entries(records).map(([id, lead]) => ({ id, ...lead })).sort((a, b) => b.submittedAt - a.submittedAt));
    });
  }

  async getPlans(): Promise<PlanConfig[]> {
    const snap = await get(ref(rtdb, 'plans'));
    if (!snap.exists()) {
      const defaults = Object.fromEntries(DEFAULT_PLANS.map(plan => [plan.id, plan]));
      await set(ref(rtdb, 'plans'), defaults);
      return DEFAULT_PLANS.map(plan => structuredClone(plan));
    }
    const stored = snap.val() as Record<string, PlanConfig>;
    return DEFAULT_PLANS.map(fallback => {
      const plan = {
        ...fallback,
        ...(stored[fallback.id] || {}),
        id: fallback.id,
        fields: stored[fallback.id]?.fields || fallback.fields
      };
      return { ...plan, maxSteps: plan.id === 'pro-premium' ? STEP_REGISTRY.length : getPlanStepLimit(plan) - 1 };
    });
  }

  async savePlans(plans: PlanConfig[]): Promise<void> {
    const data = Object.fromEntries(plans.map(plan => [plan.id, { ...plan, maxSteps: plan.id === 'pro-premium' ? STEP_REGISTRY.length : getPlanStepLimit(plan) - 1 }]));
    await set(ref(rtdb, 'plans'), data);
  }

  async findEnrollmentByEmail(email: string): Promise<EnrollmentLead | null> {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return null;
    const enrollments = await this.getEnrollments();
    return enrollments.find(lead => lead.email.trim().toLowerCase() === normalized && lead.paymentDone === true) || null;
  }

  async setPaymentStatus(id: string, paymentDone: boolean, receivedAmount?: number): Promise<EnrollmentLead> {
    if (receivedAmount !== undefined && !isValidPlanReceivedAmount(receivedAmount)) {
      throw new Error('Enter a valid amount received, including 0 for complimentary access.');
    }
    return this.updateEnrollmentPayment(id, lead => {
      const { paymentApprovedAt, ...current } = lead;
      return {
        ...current,
        paymentDone,
        ...(paymentDone ? {
          receivedAmount: receivedAmount ?? getEnrollmentPlanAmount(lead),
          paymentApprovedAt: lead.paymentDone ? paymentApprovedAt ?? Date.now() : Date.now()
        } : {})
      };
    });
  }

  private async updateEnrollmentPayment(
    enrollmentId: string,
    mutate: (lead: EnrollmentLead) => EnrollmentLead
  ): Promise<EnrollmentLead> {
    const enrollmentRef = ref(rtdb, `enrollments/${enrollmentId}`);
    if (!(await get(enrollmentRef)).exists()) throw new Error('Plan request not found.');

    const result = await runTransaction(enrollmentRef, value => {
      if (!value) return;
      const updated = mutate({ ...value, id: enrollmentId });
      const { id, ...data } = updated;
      return {
        ...data,
        stepAddOnRevenue: getEnrollmentAddOnRevenue(updated),
        totalPaidAmount: getEnrollmentTotalPaid(updated)
      };
    }, { applyLocally: false });

    if (!result.committed) throw new Error('The payment could not be saved.');
    return { ...result.snapshot.val(), id: enrollmentId };
  }
  async saveStep(
    uniqueId: string,
    stepId: string,
    payload: Record<string, unknown>
  ): Promise<void> {
    if (!STEP_REGISTRY.some(step => step.id === stepId)) throw new Error('Unknown step');
    const record = await this.getProjectRecord(uniqueId);
    if (!record) throw new Error('Project not found');
    const result = await runTransaction(ref(rtdb, 'projects/' + record.key), (project: SurpriseProject | null) => {
      if (!project) return null;
      if (project.uniqueId !== record.project.uniqueId) return;
      const now = Date.now();
      return {
        ...project,
        steps: { ...project.steps, [stepId]: { ...payload, updatedAt: now } },
        updatedAt: now
      };
    }, { applyLocally: false });
    if (!result.committed || !result.snapshot.exists()) throw new Error('Project changed. Reopen your surprise setup.');
  }
}