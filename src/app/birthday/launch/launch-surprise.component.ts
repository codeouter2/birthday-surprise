import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { BirthdayComponent } from '../birthday';
import { BIRTHDAY_CONFIG } from '../config';
import { STEP_REGISTRY, STEP_CONFIG_KEYS, SurpriseRtdbService } from '../services/birthday-project.service';
import { SUPABASE_STORAGE_BUCKET, SUPABASE_URL, supabase } from '../core/supabase.client';
@Component({
 selector: 'app-launch-surprise',
 standalone: true,
 imports: [CommonModule, BirthdayComponent],
 template: `
 <section class="surprise-loading" *ngIf="!ready && !error">
   <div class="loading-stars" aria-hidden="true"><span>&#10022;</span><span>&#10022;</span><span>&#10022;</span><span>&#10022;</span></div>
   <div class="loading-gift" aria-hidden="true"><span class="loading-gift-bow"></span><span class="loading-gift-lid"></span><span class="loading-gift-body"></span></div>
   <h1 aria-live="polite">
     {{ recipientName ? 'Loading just for you,' : 'Loading just for you...' }}
     <strong class="loading-recipient" *ngIf="recipientName">{{ recipientName }}</strong>
   </h1>
   <div class="loading-percentage" role="progressbar" aria-label="Loading just for you"
        [attr.aria-valuenow]="loadingProgress" aria-valuemin="0" aria-valuemax="100">
     {{ loadingProgress }}<span>%</span>
   </div>
   <div class="loading-track" aria-hidden="true"><span [style.width.%]="loadingProgress"></span></div>
   <div class="loading-brand"><img src="/quicks-surprise-icon.svg" alt=""> quicks-surprise</div>
 </section>
  <section class="surprise-unavailable" *ngIf="error" role="status">
   <div class="unavailable-icon" aria-hidden="true"><i class="fa-solid fa-lock"></i></div>
   <h1>Surprise unavailable</h1>
   <p>{{ error }}</p>
   <div class="unavailable-brand"><img src="/quicks-surprise-icon.svg" alt=""> quicks-surprise</div>
 </section>
 <app-birthday *ngIf="ready && !error" [config]="config" [currentStep]="first" [enabledSteps]="enabled"></app-birthday>
 `,
 styles: [`
 .surprise-loading {
   min-height: 100vh; min-height: 100svh; display: flex; flex-direction: column;
   align-items: center; justify-content: center; text-align: center; position: relative;
   box-sizing: border-box; padding: 24px; overflow: hidden;
   background: radial-gradient(ellipse at 50% 40%,#76516c,#38283f 66%,#231b34); color: #fff1da;
 }
 .surprise-loading h1 { max-width:100%; overflow-wrap:anywhere; font: 700 clamp(1.9rem, 7vw, 2.7rem)/1.2 'Dancing Script', Georgia, serif; margin: 20px 0 18px; text-shadow: 0 2px 18px #f5c6ac66; }
 .loading-recipient {
   display:block; width:fit-content; max-width:100%; margin:8px auto 0;
   padding:5px 15px 8px; border:1px solid #ffdb9f88; border-radius:14px;
   background:linear-gradient(120deg,#fff2c929,#ffdca012); color:#ffe1a1;
   font:700 clamp(2.2rem,10vw,3.8rem)/1.15 'Dancing Script',Georgia,serif;
   text-shadow:0 0 20px #ffc96e80; box-shadow:0 0 24px #ffc96e20;
   overflow-wrap:anywhere; animation:loading-recipient-in .55s ease both;
 }
 @keyframes loading-recipient-in { from { opacity:0; transform:translateY(8px) scale(.96); } to { opacity:1; transform:none; } }
 @media (prefers-reduced-motion: reduce) { .loading-recipient { animation:none; } }
 .loading-gift { width: 90px; height: 100px; position: relative; animation: loading-gift-float 1.7s ease-in-out infinite; }
 .loading-gift-body { position: absolute; inset: 36% 8% 0; border: 1px solid #f3bcaa; border-radius: 0 0 9px 9px; background: linear-gradient(90deg,#bc6486 0 40%,#ffdb9d 40% 60%,#e79a9f 60%); box-shadow: 0 10px 30px #1c142955; }
 .loading-gift-lid { position: absolute; z-index: 1; inset: 28% 0 47%; border-radius: 5px; background: linear-gradient(90deg,#d37b96 0 40%,#ffe0a7 40% 60%,#efb0ae 60%); border: 1px solid #f3c5ab; box-shadow: 0 4px 8px #341d3c44; }
 .loading-gift-bow { position: absolute; top: 5%; left: 43%; width: 14%; height: 15%; z-index: 2; border-radius: 50%; background: #ffe0a7; }
 .loading-gift-bow::before,.loading-gift-bow::after { content: ''; position: absolute; width: 27px; height: 19px; top: -6px; border: 4px solid #f8d39a; border-radius: 70% 35% 65% 45%; }
 .loading-gift-bow::before { right: 50%; rotate: 18deg; }
 .loading-gift-bow::after { left: 50%; rotate: -18deg; }
 .loading-percentage { font: 700 clamp(2.6rem, 11vw, 4.2rem)/1 'Poppins',sans-serif; font-variant-numeric: tabular-nums; color: #ffdfa5; text-shadow: 0 0 24px #f7d2a04d; }
 .loading-percentage span { font-size: .5em; margin-left: 3px; }
 .loading-track { width: min(280px, 76vw); height: 7px; margin-top: 17px; border-radius: 999px; background: #fff2de2d; overflow: hidden; border: 1px solid #ffe2b32d; }
 .loading-track > span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg,#ed9dba,#ffe2a6); box-shadow: 0 0 9px #ffd49a; transition: width .07s linear; }
 .loading-brand { display: flex; align-items: center; gap: 6px; margin-top: 28px; color: #f5dac4; font: 600 .83rem 'Poppins',sans-serif; letter-spacing: .04em; }
 .loading-brand img { width: 22px; height: 22px; }
 .loading-stars { position: absolute; inset: 0; pointer-events: none; }
 .loading-stars span { position: absolute; color: #ffe5ae; font-size: 1.15rem; text-shadow: 0 0 13px #fbd49a; animation: loading-star-glow 1.8s ease-in-out infinite alternate; }
 .loading-stars span:nth-child(1) { top: 22%; left: 19%; }
 .loading-stars span:nth-child(2) { top: 30%; right: 20%; animation-delay: -.7s; }
 .loading-stars span:nth-child(3) { bottom: 24%; left: 28%; animation-delay: -1.1s; }
 .loading-stars span:nth-child(4) { bottom: 31%; right: 13%; animation-delay: -.4s; }
 .surprise-unavailable {
   min-height:100vh; min-height:100svh; display:flex; flex-direction:column; justify-content:center; align-items:center;
   padding:24px; text-align:center; box-sizing:border-box; background:radial-gradient(ellipse at 50% 40%,#76516c,#38283f 68%,#231b34);
   color:#fff1da;
 }
 .unavailable-icon { display:grid; place-items:center; width:74px; height:74px; border:1px solid #ffdc9f77; border-radius:22px; background:#fff5dc14; color:#ffdfaa; font-size:1.7rem; box-shadow:0 10px 30px #231b3455; }
 .surprise-unavailable h1 { margin:19px 0 9px; font:700 clamp(1.8rem,7vw,2.7rem)/1.2 'Dancing Script',Georgia,serif; }
 .surprise-unavailable p { max-width:440px; margin:0; color:#f2d7cc; line-height:1.65; font:.9rem/1.65 'Poppins',sans-serif; overflow-wrap:anywhere; }
 .unavailable-brand { display:flex; align-items:center; gap:7px; margin-top:32px; font:600 .8rem 'Poppins',sans-serif; color:#f5dac4; }
 .unavailable-brand img { width:22px; height:22px; }
 @keyframes loading-gift-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
 @keyframes loading-star-glow { from { opacity: .25; scale: .7; } to { opacity: 1; scale: 1.15; } }
 @media (prefers-reduced-motion: reduce) { .loading-gift, .loading-stars span { animation: none; } .loading-track > span { transition: none; } }
 `]
})
export class LaunchSurpriseComponent implements OnInit, OnDestroy {
 config = structuredClone(BIRTHDAY_CONFIG);
 enabled: number[] = []; first = STEP_REGISTRY.length + 1; ready = false; error = '';
 loadingProgress = 0;
 recipientName = '';
 private recipientVisibleUntil = 0;
 private loadingTarget = 65;
 private loadingTimer: ReturnType<typeof setInterval> | null = null;
 private destroyed = false;
 private stopWatchingProject?: () => void;
 constructor(private route: ActivatedRoute, private service: SurpriseRtdbService) {}
 async ngOnInit(): Promise<void> {
 this.loadingTimer = setInterval(() => {
   if (this.loadingProgress === 100) {
     this.stopLoadingTimer();
     this.ready = true;
     return;
   }
   const target = this.loadingTarget === 100 && Date.now() < this.recipientVisibleUntil ? 99 : this.loadingTarget;
   const remaining = target - this.loadingProgress;
   if (remaining > 0) this.loadingProgress = Math.min(target, this.loadingProgress + Math.max(1, Math.ceil(remaining / 4)));
 }, 45);
 try {
 const id = this.route.snapshot.paramMap.get('uniqueId') || '';
 const project = await this.service.getProject(id);
 if (this.destroyed) return;
 if (!project) throw new Error('This surprise link is no longer available.');
 if (project.active === false) {
   this.blockLaunch('This surprise link has been temporarily disabled.');
   return;
 }
 this.stopWatchingProject = this.service.watchProject(project.storageProjectId || project.uniqueId, updatedProject => {
   if (this.destroyed) return;
   if (!updatedProject || updatedProject.uniqueId !== project.uniqueId) {
     this.blockLaunch('This surprise link is no longer available.');
   } else if (updatedProject.active === false) {
     this.blockLaunch('This surprise link has been temporarily disabled.');
   }
 });
 this.recipientName = project.name.trim();
 this.recipientVisibleUntil = Date.now() + 1200;
 this.config.meta.recipientName = this.recipientName;
 STEP_REGISTRY.forEach((step,i) => {
 const data = {...this.service.getDefaultStepData(step.id,project.name,project.age), ...project.steps?.[step.id]};
    if (step.id === 'step5' && (typeof data['songUrl'] !== 'string' || !String(data['songUrl']).trim())) data['songUrl'] = '/hbd.mp3';
 if (i === 0) {
  data['birthdayPin'] = data['correctPin'];
  data['defaultMode'] = data['defaultMode'] === 'passcode' ? 'passcode' : 'pin';
 }
 Object.assign(this.config[STEP_CONFIG_KEYS[i]],data);
 if (step.id === 'step11' || step.id === 'step12') {
   const selected = project.selectedStepIds;
   if (selected?.length ? !selected.includes(step.id) : !project.steps?.[step.id]) return;
 }
 if (data['enabled'] !== false) this.enabled.push(i+1);
 });
 this.loadingTarget = 90;
 await this.reconcileGalleryPhotos(project.storageProjectId || project.uniqueId);
 if (this.destroyed || this.error) return;
 const requested = STEP_REGISTRY.findIndex(s => s.id === this.route.snapshot.queryParamMap.get('step')) + 1;
 if (requested > 0) { this.first = requested; this.enabled = [requested]; this.config.step8Proposal.enabled = true; }
 else this.first = this.enabled[0] ?? (STEP_REGISTRY.length + 1);
 this.loadingTarget = 100;
 } catch(e) {
  this.stopLoadingTimer();
  if (!this.destroyed) this.error = e instanceof Error ? e.message : 'Unable to load project';
 }
 }

 ngOnDestroy(): void {
  this.destroyed = true;
  this.stopWatchingProject?.();
  this.stopLoadingTimer();
 }

 private blockLaunch(message: string): void {
  this.stopLoadingTimer();
  this.ready = false;
  this.error = message;
 }

 private stopLoadingTimer(): void {
  if (this.loadingTimer !== null) clearInterval(this.loadingTimer);
  this.loadingTimer = null;
 }

 private async reconcileGalleryPhotos(projectId: string): Promise<void> {
  try {
   const safeId = projectId.replace(/[^a-zA-Z0-9_-]/g, '_');
   const folder = `projects/${safeId}/step10/photos`;
   const { data: stored, error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).list(folder, { limit: 100, offset: 0 });
   if (error) return;
   const storedNames = new Set((stored || []).map(item => item.name));
   const defaults = BIRTHDAY_CONFIG.step10Gallery.galleryPhotos;
   const rawPhotos = Array.isArray(this.config.step10Gallery.galleryPhotos) ? this.config.step10Gallery.galleryPhotos : [];
   const photos = rawPhotos
    .filter((photo: any) => photo && typeof photo === 'object')
    .map((photo: any) => {
     const rawUrl = typeof photo.url === 'string' ? photo.url.trim() : '';
     const localAsset = rawUrl.match(/^\/?(?:gallery|gallary)(\d+)(?:\.(png|jpe?g))?$/i);
     return { ...photo, url: localAsset ? `/gallary${localAsset[1]}.${localAsset[2] || 'png'}` : rawUrl };
    })
    .filter((photo: any) => photo.url.startsWith('/') || /^https?:\/\//i.test(photo.url));

   const isMissingStoragePhoto = (photo: any): boolean => {
    if (typeof photo.url !== 'string') return false;
    try {
     const url = new URL(photo.url);
     const prefix = `/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/`;
     if (url.origin !== new URL(SUPABASE_URL).origin || !url.pathname.startsWith(prefix)) return false;
     const path = decodeURIComponent(url.pathname.slice(prefix.length));
     if (!path.startsWith(`${folder}/`)) return false;
     return !storedNames.has(path.slice(folder.length + 1).split('/').pop() || '');
    } catch { return false; }
   };

   const required = photos.slice(0, 3).map((photo: any, index: number) =>
    isMissingStoragePhoto(photo) ? { ...defaults[index] } : photo
   );
   for (let index = required.length; index < 3; index++) required.push({ ...defaults[index] });
   const extras = photos.slice(3).filter((photo: any) =>
    !/^\/?(?:gallery|gallary)\d+\.(png|jpe?g)$/i.test(photo.url) && !isMissingStoragePhoto(photo)
   );
   this.config.step10Gallery.galleryPhotos = [...required, ...extras];

   const songFolder = `projects/${safeId}/step10/gallerySongUrl`;
   const songUrl = this.config.step10Gallery.gallerySongUrl;
   if (typeof songUrl !== 'string' || !songUrl.trim()) this.config.step10Gallery.gallerySongUrl = '/song.mp3';
   if (typeof songUrl === 'string') {
    try {
     const song = new URL(songUrl);
     const prefix = `/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/`;
     if (song.origin === new URL(SUPABASE_URL).origin && song.pathname.startsWith(prefix)) {
      const path = decodeURIComponent(song.pathname.slice(prefix.length));
      if (path.startsWith(`${songFolder}/`)) {
       const { data: songs, error: songError } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).list(songFolder, { limit: 100, offset: 0 });
       const name = path.slice(songFolder.length + 1).split('/').pop() || '';
       if (!songError && !(songs || []).some(item => item.name === name)) this.config.step10Gallery.gallerySongUrl = '/song.mp3';
      }
     }
    } catch { /* Keep the configured public fallback. */ }
   }
  } catch {
   return;
  }
 }
}
