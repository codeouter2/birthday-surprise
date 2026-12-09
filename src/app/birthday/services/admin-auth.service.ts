import { Injectable } from '@angular/core';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { auth } from '../core/firebase.client';

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  async isSignedIn(): Promise<boolean> {
    const user = auth.currentUser ?? await new Promise<User | null>(resolve => {
      let unsubscribe = () => {};
      unsubscribe = onAuthStateChanged(auth, currentUser => {
        unsubscribe();
        resolve(currentUser);
      }, () => resolve(null));
    });
    if (!user) return false;
    return user !== null;
  }

  async signIn(username: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth, username.trim(), password);
  }

  async signOut(): Promise<void> { await signOut(auth); }
}
