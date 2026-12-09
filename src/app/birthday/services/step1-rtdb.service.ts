import { Injectable } from '@angular/core';
import { ref, set, get, update } from 'firebase/database';
import { rtdb } from '../core/firebase.client';
import type { Step1Payload } from './birthday-project.service';

@Injectable({
  providedIn: 'root'
})
export class Step1RtdbService {
  async saveStep1Data(projectId: string, data: Step1Payload): Promise<void> {
    const cleanId = (projectId || 'default-project').trim();
    const step1Ref = ref(rtdb, `projects/${cleanId}/step1`);
    await set(step1Ref, {
      ...data,
      updatedAt: Date.now()
    });
    await update(ref(rtdb, `projects/${cleanId}`), {
      lastUpdatedAt: Date.now()
    });
  }

  async loadStep1Data(projectId: string): Promise<Partial<Step1Payload> | null> {
    const cleanId = (projectId || 'default-project').trim();
    const snapshot = await get(ref(rtdb, `projects/${cleanId}/step1`));
    if (!snapshot.exists()) {
      return null;
    }
    const value = snapshot.val();
    const { updatedAt, ...formFields } = value;
    return formFields as Partial<Step1Payload>;
  }
}