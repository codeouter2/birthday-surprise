import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { BirthdayComponent } from '../birthday';
import { BIRTHDAY_CONFIG } from '../config';
import { STEP_REGISTRY, STEP_CONFIG_KEYS, SurpriseRtdbService } from '../services/birthday-project.service';
import { SUPABASE_STORAGE_BUCKET, SUPABASE_URL, supabase } from '../core/supabase.client';
@Component({selector:'app-launch-surprise', standalone:true, imports:[CommonModule,BirthdayComponent], template:`
<p *ngIf="error">{{error}}</p><p *ngIf="!ready && !error">Loading...</p>
<app-birthday *ngIf="ready" [config]="config" [currentStep]="first" [enabledSteps]="enabled"></app-birthday>`})
export class LaunchSurpriseComponent implements OnInit {
 config = structuredClone(BIRTHDAY_CONFIG);
 enabled: number[] = []; first = 11; ready = false; error = '';
 constructor(private route: ActivatedRoute, private service: SurpriseRtdbService) {}
 async ngOnInit(): Promise<void> {
 try {
 const id = this.route.snapshot.paramMap.get('uniqueId') || '';
 const project = await this.service.getProject(id);
 if (!project) throw new Error('Project not found');
 this.config.meta.recipientName = project.name;
 STEP_REGISTRY.forEach((step,i) => {
 const data = {...this.service.getDefaultStepData(step.id,project.name,project.age), ...project.steps?.[step.id]};
    if (step.id === 'step5' && (typeof data['songUrl'] !== 'string' || !String(data['songUrl']).trim())) data['songUrl'] = '/hbd.mp3';
 if (i === 0) {
  data['birthdayPin'] = data['correctPin'];
  data['defaultMode'] = data['defaultMode'] === 'passcode' ? 'passcode' : 'pin';
 }
 Object.assign(this.config[STEP_CONFIG_KEYS[i]],data);
 if (data['enabled'] !== false) this.enabled.push(i+1);
 });
 await this.reconcileGalleryPhotos(id);
 const requested = STEP_REGISTRY.findIndex(s => s.id === this.route.snapshot.queryParamMap.get('step')) + 1;
 if (requested > 0) { this.first = requested; this.enabled = [requested]; this.config.step8Proposal.enabled = true; }
 else this.first = this.enabled[0] ?? 11;
 this.ready = true;
 } catch(e) { this.error = e instanceof Error ? e.message : 'Unable to load project'; }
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
