import { BIRTHDAY_CONFIG } from '../config';
export const STEP_CONFIG_KEYS = ['step1Passcode', 'step2Greeting', 'step3Balloons', 'step4Bouquet', 'step5Cake', 'step6Moments', 'step7Letter', 'step8Proposal', 'step9Coupons', 'step10Gallery', 'step11Scratch', 'step12Puzzle'] as const;
import { Injectable } from '@angular/core';
import { ref, set, get, update, push, onValue, remove } from 'firebase/database';
import { rtdb } from '../core/firebase.client';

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
  name: string;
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
  paymentApprovedAt?: number;
  isManual?: boolean;
  stepAddOns?: Record<string, StepAddOnRequest>;
}

export interface StepAddOnRequest {
  stepId: string;
  amount: number;
  status: 'pending' | 'paid';
  requestedAt: number;
  requestId?: string;
  paidAt?: number;
}

export interface StepAddOnGroup {
  id: string;
  stepIds: string[];
  amount: number;
  status: 'pending' | 'paid';
  requestedAt: number;
}

export const DEFAULT_PLANS: PlanConfig[] = [
  { id: 'premium', name: 'Premium', price: 199, duration: '1 month', maxSteps: 7, description: 'A thoughtful surprise with up to seven steps.', fields: [] },
  { id: 'pro-premium', name: 'Pro Premium', price: 499, duration: 'Lifetime', maxSteps: STEP_REGISTRY.length, description: 'Every surprise step with lifetime access.', fields: [] }
];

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
    const uniqueId = this.generateUniqueId(name);
    const now = Date.now();
    const steps: Record<string, Record<string, unknown>> = {};

    const selectedStepIds = options.selectedStepIds?.length ? [...new Set(options.selectedStepIds)] : STEP_REGISTRY.map(step => step.id);
    for (const def of STEP_REGISTRY) {
      steps[def.id] = { ...this.getDefaultStepData(def.id, name, age), enabled: selectedStepIds.includes(def.id) };
    }

    const project: SurpriseProject = {
      uniqueId,
      name: name.trim(),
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

  async getProject(uniqueId: string): Promise<SurpriseProject | null> {
    const id = this.cleanId(uniqueId);
    const snap = await get(ref(rtdb, `projects/${id}`));
    return snap.exists() ? (snap.val() as SurpriseProject) : null;
  }

  watchProject(uniqueId: string, onChange: (project: SurpriseProject | null) => void): () => void {
    return onValue(ref(rtdb, `projects/${this.cleanId(uniqueId)}`), snapshot => {
      onChange(snapshot.exists() ? snapshot.val() as SurpriseProject : null);
    });
  }

  async getProjects(): Promise<SurpriseProject[]> {
    const snap = await get(ref(rtdb, 'projects'));
    if (!snap.exists()) return [];
    const projects = snap.val() as Record<string, SurpriseProject>;
    return Object.values(projects).sort((a, b) => b.createdAt - a.createdAt);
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
    return Math.max(1, Math.min(STEP_REGISTRY.length, (Number(plan.maxSteps) || 1) + paidAddOns));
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

  async approveStepAddOn(enrollmentId: string, requestId: string): Promise<void> {
    const lead = (await this.getEnrollments()).find(item => item.id === enrollmentId);
    const group = this.groupStepAddOns(lead?.stepAddOns || {}).find(item => item.id === requestId);
    if (!lead || !group) throw new Error('Step payment request not found.');
    if (group.status === 'paid') return;
    const paidAt = Date.now();
    for (const stepId of group.stepIds) await update(ref(rtdb, `enrollments/${enrollmentId}/stepAddOns/${stepId}`), { status: 'paid', paidAt });
    const planAmount = Object.values(lead.stepAddOns || {})
      .filter(addOn => addOn.status === 'paid' || group.stepIds.includes(addOn.stepId))
      .reduce((sum, addOn) => sum + (Number(addOn.amount) || 50), 0);
    await update(ref(rtdb, `enrollments/${enrollmentId}`), {
      stepAddOnRevenue: planAmount,
      totalPaidAmount: (Number(lead.price) || 0) + planAmount
    });
    const project = await this.getProjectForEnrollment(lead);
    if (!project) return;
    const selected = project.selectedStepIds?.length
      ? [...project.selectedStepIds]
      : STEP_REGISTRY.filter(step => (!['step11', 'step12'].includes(step.id) || !!project.steps?.[step.id]) && project.steps?.[step.id]?.['enabled'] !== false).map(step => step.id);
    const next = [...selected, ...group.stepIds.filter(id => !selected.includes(id))];
    if (next.length > selected.length) await this.saveProjectSteps(project.uniqueId, next);
  }

  async reopenPaidStepAddOn(enrollmentId: string, requestId: string): Promise<void> {
    const lead = (await this.getEnrollments()).find(item => item.id === enrollmentId);
    const group = this.groupStepAddOns(lead?.stepAddOns || {}).find(item => item.id === requestId);
    if (!lead || !group || group.status !== 'paid') throw new Error('Paid step request not found.');

    for (const stepId of group.stepIds) {
      await update(ref(rtdb, 'enrollments/' + enrollmentId + '/stepAddOns/' + stepId), { status: 'pending', paidAt: null });
    }
    const remainingPaidAmount = Object.values(lead.stepAddOns || {})
      .filter(addOn => addOn.status === 'paid' && !group.stepIds.includes(addOn.stepId))
      .reduce((sum, addOn) => sum + (Number(addOn.amount) || 50), 0);
    await update(ref(rtdb, 'enrollments/' + enrollmentId), {
      stepAddOnRevenue: remainingPaidAmount,
      totalPaidAmount: (lead.paymentDone ? Number(lead.price) || 0 : 0) + remainingPaidAmount
    });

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
      if (!group.stepIds.includes(stepId)) { group.stepIds.push(stepId); group.amount += Number(request.amount) || 50; }
      if (request.status === 'pending') group.status = 'pending';
      group.requestedAt = Math.min(group.requestedAt || request.requestedAt, request.requestedAt || group.requestedAt);
      groups.set(id, group);
    }
    return [...groups.values()].sort((a, b) => a.requestedAt - b.requestedAt);
  }

  async saveProjectSteps(uniqueId: string, stepIds: string[]): Promise<void> {
    const id = this.cleanId(uniqueId);
    const project = await this.getProject(id);
    if (!project) throw new Error('Project not found.');
    const selected = [...new Set(stepIds)];
    if (!selected.includes('step1')) throw new Error('Step 1 must stay included.');
    if (selected.some(stepId => !STEP_REGISTRY.some(step => step.id === stepId))) throw new Error('Invalid step selection.');
    const limit = await this.getProjectStepLimit(project);
    if (selected.length > limit) throw new Error(`Your plan allows up to ${limit} steps.`);
    const updates: Record<string, unknown> = { selectedStepIds: selected, updatedAt: Date.now() };
    for (const step of STEP_REGISTRY) updates[`steps/${step.id}/enabled`] = selected.includes(step.id);
    await update(ref(rtdb, `projects/${id}`), updates);
  }

  async createEnrollment(lead: Omit<EnrollmentLead, 'id' | 'submittedAt' | 'paymentApprovedAt'>): Promise<string> {
    const email = lead.email.trim().toLowerCase();
    const phoneInput = lead.phone.trim();
    const phone = phoneInput.replace(/\D/g, '');
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email) || email.includes('..')) {
      throw new Error('Enter a valid email address, such as name@example.com.');
    }
    if (!/^\+?[0-9 ()-]+$/.test(phoneInput) || phone.length < 10 || phone.length > 15) {
      throw new Error('Enter a valid phone number with 10 to 15 digits.');
    }
    const existing = await this.getEnrollments();
    if (existing.some(item => item.email.trim().toLowerCase() === email)) {
      throw new Error('This email already has a plan request. Use a different email.');
    }
    if (existing.some(item => item.phone.replace(/\D/g, '') === phone)) {
      throw new Error('This phone number already has a plan request. Use a different number.');
    }
    const enrollmentRef = push(ref(rtdb, 'enrollments'));
    if (!enrollmentRef.key) throw new Error('Could not create enrollment record.');
    const paymentDone = lead.paymentDone === true;
    await set(enrollmentRef, { ...lead, email, phone, paymentDone, paymentApprovedAt: paymentDone ? Date.now() : null, isManual: lead.isManual === true, submittedAt: Date.now() });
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
    return DEFAULT_PLANS.map(fallback => ({
      ...fallback,
      ...(stored[fallback.id] || {}),
      id: fallback.id,
      fields: stored[fallback.id]?.fields || fallback.fields,
      ...(fallback.id === 'pro-premium' ? { maxSteps: STEP_REGISTRY.length } : {})
    }));
  }

  async savePlans(plans: PlanConfig[]): Promise<void> {
    const data = Object.fromEntries(plans.map(plan => [plan.id, plan.id === 'pro-premium' ? { ...plan, maxSteps: STEP_REGISTRY.length } : plan]));
    await set(ref(rtdb, 'plans'), data);
  }

  async findEnrollmentByEmail(email: string): Promise<EnrollmentLead | null> {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return null;
    const enrollments = await this.getEnrollments();
    return enrollments.find(lead => lead.email.trim().toLowerCase() === normalized && lead.paymentDone === true) || null;
  }

  async setPaymentStatus(id: string, paymentDone: boolean): Promise<void> {
    await update(ref(rtdb, `enrollments/${id}`), { paymentDone, paymentApprovedAt: paymentDone ? Date.now() : null });
  }

  async saveStep(
    uniqueId: string,
    stepId: string,
    payload: Record<string, unknown>
  ): Promise<void> {
    const id = this.cleanId(uniqueId);
    const now = Date.now();
    if (!STEP_REGISTRY.some(step => step.id === stepId)) throw new Error('Unknown step');
    if (!(await this.getProject(id))) throw new Error('Project not found');
    await update(ref(rtdb, `projects/${id}`), {
      [`steps/${stepId}`]: { ...payload, updatedAt: now }, updatedAt: now
    });
  }
}
