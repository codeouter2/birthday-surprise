import { AfterViewInit, Component, ElementRef, inject, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule, DOCUMENT, Location } from '@angular/common';
import { Router } from '@angular/router';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-heart-qr-share',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="qr-share">
    <div class="qr-card">
      <div class="qr-header">
        <h3>💖 Heart QR for WhatsApp</h3>
        <span class="url-preview">{{ launchUrl }}</span>
      </div>

      <div class="canvas-box">
        <canvas #qrCanvas width="440" height="440"></canvas>
      </div>
      <div class="qr-caption"><span aria-hidden="true">✦</span><strong>Surprise QR</strong><small>Scan to open this surprise</small></div>

      <div class="actions">
        <button type="button" class="jpg-btn" aria-label="Download square QR code as PNG" (click)="downloadPng()">
          ⬇ Download
        </button>
        <button type="button" class="copy-btn" aria-label="Copy surprise URL" [class.copied]="copied" (click)="copyLink()">
          {{ copied ? '✅ Link Copied!' : '📋 Copy Launch URL' }}
        </button>
        <button type="button" class="whatsapp-btn" (click)="openShareComposer()">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i><span>WhatsApp</span>
        </button>
      </div>
    </div>
    <div class="share-backdrop" *ngIf="shareOpen" (click)="closeShareComposer()">
      <section class="share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-title" (click)="$event.stopPropagation()">
        <button class="share-close" type="button" aria-label="Close share dialog" (click)="closeShareComposer()">×</button>
        <span class="share-kicker">A LITTLE SURPRISE TO SHARE</span>
        <h3 id="share-title">Write your message</h3>
        <p>Your note will be added to a keepsake QR image. On supported devices, choose WhatsApp in the share menu to send the image and message.</p>
        <label for="poster-title">Poster title</label>
        <input id="poster-title" class="poster-title-input" maxlength="48" [value]="shareTitle"
          (input)="shareTitle = $any($event.target).value" placeholder="A little surprise for you" />
        <label for="whatsapp-message">Your message</label>
        <textarea id="whatsapp-message" maxlength="180" [value]="shareMessage" (input)="shareMessage = $any($event.target).value"
          placeholder="Write something sweet..."></textarea>
        <div class="share-url"><i class="fa-solid fa-link" aria-hidden="true"></i><span>{{ launchUrl }}</span></div>
        <p class="share-error" *ngIf="shareError" role="alert">{{ shareError }}</p>
        <p class="share-notice" *ngIf="shareNotice" role="status">{{ shareNotice }}</p>
        <a *ngIf="whatsAppUrl" [href]="whatsAppUrl" target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
        <div class="share-dialog-actions">
          <button type="button" class="share-cancel" (click)="closeShareComposer()">Cancel</button>
          <button type="button" class="share-send" (click)="shareOnWhatsApp()"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Share QR image</button>
        </div>
      </section>
    </div>
    </div>
  `,
  styles: [`
    .qr-card {
      position:relative;
      isolation:isolate;
      overflow:hidden;
      background:linear-gradient(145deg,#ffffffef,#fff8fcf0);
      border:1px solid #ffffff;
      border-radius:25px;
      padding:22px;
      box-shadow:0 22px 55px #71304f18,0 3px 12px #71304f0a,inset 0 1px 0 #fff;
      text-align: center;
      backdrop-filter:blur(14px);
      animation:qr-card-arrive .55s cubic-bezier(.2,.75,.25,1) both;
      transition:transform .25s ease,box-shadow .25s ease;
    }
    .qr-share { position:relative; }
    .qr-card::before { position:absolute; z-index:-1; top:-86px; right:-66px; width:190px; height:190px; content:""; border-radius:50%; background:radial-gradient(circle,#ffb8dc88,transparent 68%); animation:qr-glow 5s ease-in-out infinite; }
    .qr-card::after { position:absolute; z-index:-1; bottom:-112px; left:-72px; width:220px; height:220px; content:""; border-radius:50%; background:radial-gradient(circle,#d9b5ff70,transparent 68%); animation:qr-glow 6s -2s ease-in-out infinite; }
    .qr-card:hover { transform:translateY(-3px); box-shadow:0 28px 65px #71304f20,0 5px 16px #71304f0c,inset 0 1px 0 #fff; }
    .qr-header h3 {
      font-family: 'Caveat', cursive;
      font-size: 2rem;
      background:linear-gradient(100deg,#4b087d,#a018a3 65%,#df176f);
      background-clip:text;
      -webkit-background-clip:text;
      color:transparent;
      margin: 0 0 4px;
    }
    .qr-header h3 { font-size:0; }
    .qr-header h3::after { content:"Surprise QR code"; display:block; font-size:2rem; }
    .url-preview {
      display: block;
      font-size: 0.76rem;
      color: #8c3b52;
      word-break: break-all;
      margin-bottom: 12px;
    }
    .qr-caption { display:grid; grid-template-columns:auto auto; justify-content:center; align-items:center; gap:2px 7px; margin:-7px 0 12px; color:#59345a; }
    .qr-caption>span { grid-row:span 2; color:#d348a1; font-size:.9rem; animation:qr-glow 3s ease-in-out infinite; }
    .qr-caption strong { font:700 .79rem Georgia,serif; letter-spacing:.025em; }
    .qr-caption small { color:#978294; font-size:.61rem; }
    .canvas-box {
      position:relative;
      isolation:isolate;
      display: flex;
      justify-content: center;
      width:max-content;
      max-width:100%;
      margin:5px auto 17px;
      padding:8px;
      border:1px solid #ffffff;
      border-radius:24px;
      background:linear-gradient(145deg,#fff6fb,#f8edff);
      box-shadow:0 12px 28px #9b3a851c,inset 0 0 0 1px #f4d8eb;
    }
    .canvas-box::before { position:absolute; z-index:-1; inset:-3px; content:""; border-radius:27px; background:conic-gradient(from 0deg,#ff42a9,#ffda82,#cf8bff,#ff76bb,#ff42a9); animation:qr-ring-turn 9s linear infinite; opacity:.75; }
    canvas {
      display:block;
      position:relative;
      width:150px !important;
      height:150px !important;
      max-width:100%;
      aspect-ratio:1;
      border:4px solid #fff;
      border-radius:18px;
      background:#fff5f8;
      box-shadow:0 5px 16px #61254f18;
    }
    .actions {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
    }
    .jpg-btn {
      border: none;
      border-radius: 16px;
      padding: 10px 16px;
      font-size: 0.84rem;
      font-weight: 600;
      color: #fff;
      min-height:44px;
      background:linear-gradient(105deg,#ff2587,#e400a0 52%,#8b24e2);
      cursor: pointer;
      box-shadow:0 8px 18px #bc168533;
      transition:transform .18s ease,box-shadow .18s ease,filter .18s ease;
      font-size:0;
    }
    .jpg-btn::after { content:"⬇ Download QR (.PNG)"; font-size:.84rem; }
    .copy-btn {
      border: 1.5px solid #ffc2d4;
      border-radius: 16px;
      padding: 10px 16px;
      font-size: 0.84rem;
      font-weight: 600;
      color: #7a2236;
      background: #fff5f8;
      cursor: pointer;
      transition:transform .18s ease,background .18s ease,box-shadow .18s ease;
    }
    .whatsapp-btn { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:44px; padding:10px 15px; border:1px solid #b9e6ca; border-radius:16px; background:linear-gradient(135deg,#f0fff5,#e5f8ed); color:#167346; font-size:.84rem; font-weight:700; cursor:pointer; transition:transform .18s ease,box-shadow .18s ease,background .18s ease; }
    .whatsapp-btn i { font-size:1.05rem; }
    .actions { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px; }
    .actions :is(.jpg-btn,.copy-btn,.whatsapp-btn) { min-width:0; min-height:41px; padding:7px 4px; border-radius:11px; font-size:.69rem; line-height:1.1; }
    .jpg-btn::after { content:"Download"; font-size:.69rem; }
    .jpg-btn::after { content:none; }
    .copy-btn { font-size:0!important; }
    .copy-btn::after { content:"Copy"; font-size:.69rem; }
    .copy-btn.copied::after { content:"Copied!"; }
    .whatsapp-btn { gap:5px; }
    .whatsapp-btn i { font-size:.95rem; }
    .whatsapp-btn span { font-size:.69rem; }
    .jpg-btn:hover,.copy-btn:hover,.whatsapp-btn:hover { transform:translateY(-2px); box-shadow:0 10px 20px #71304f20; filter:saturate(1.08); }
    .jpg-btn:active,.copy-btn:active,.whatsapp-btn:active { transform:scale(.98); }
    :is(.jpg-btn,.copy-btn,.whatsapp-btn):focus-visible { outline:3px solid #a52f8655; outline-offset:3px; }
    .share-backdrop { position:fixed; z-index:1200; inset:0; display:grid; place-items:center; overflow:auto; padding:20px; background:#241528a8; backdrop-filter:blur(8px); animation:qr-card-arrive .2s ease both; }
    .share-dialog { position:relative; width:min(100%,480px); margin:auto; padding:30px; border:1px solid #fff; border-radius:23px; background:linear-gradient(145deg,#fff,#fff7fc); box-shadow:0 28px 90px #21102055; text-align:left; animation:qr-card-arrive .3s cubic-bezier(.2,.75,.25,1) both; }
    .share-close { position:absolute; top:13px; right:13px; display:grid; place-items:center; width:36px; height:36px; border:1px solid #efdfeb; border-radius:11px; background:#fff; color:#704d68; font-size:1.35rem; cursor:pointer; }
    .share-kicker { color:#a45d82; font-size:.64rem; font-weight:850; letter-spacing:.13em; }
    .share-dialog h3 { margin:9px 35px 6px 0; color:#4b087d; font:500 1.8rem Georgia,serif; }
    .share-dialog p { margin:0 0 16px; color:#786878; font-size:.83rem; line-height:1.55; }
    .share-dialog label { display:block; margin-bottom:7px; color:#563950; font-size:.78rem; font-weight:750; }
    .poster-title-input { display:block; width:100%; min-height:44px; margin-bottom:13px; padding:10px 13px; border:1px solid #e9d7e5; border-radius:13px; background:#fff; color:#382538; font:inherit; font-size:.9rem; }
    .poster-title-input:focus { outline:3px solid #a52f8628; border-color:#b879a0; }
    .share-dialog textarea { display:block; width:100%; min-height:116px; resize:vertical; padding:12px 13px; border:1px solid #e9d7e5; border-radius:13px; background:#fff; color:#382538; font:inherit; font-size:.9rem; line-height:1.5; box-shadow:inset 0 2px 5px #47243c08; }
    .share-dialog textarea:focus { outline:3px solid #a52f8628; border-color:#b879a0; }
    .share-url { display:flex; align-items:center; gap:8px; min-width:0; margin-top:11px; padding:10px 11px; border-radius:10px; background:#f8eff6; color:#7f4d71; font-size:.72rem; }
    .share-url span { min-width:0; overflow-wrap:anywhere; }
    .share-error { margin:9px 0 0!important; color:#b4234f!important; }
    .share-notice { margin:9px 0 0!important; color:#24734d!important; }
    .share-dialog-actions { display:flex; justify-content:flex-end; gap:9px; margin-top:19px; }
    .share-cancel,.share-send { min-height:44px; padding:10px 14px; border-radius:11px; font-size:.8rem; font-weight:750; cursor:pointer; transition:transform .16s ease,box-shadow .16s ease; }
    .share-cancel { border:1px solid #eadce7; background:#fff; color:#674c63; }
    .share-send { display:inline-flex; align-items:center; gap:8px; border:0; background:linear-gradient(110deg,#24a85a,#138143); color:#fff; box-shadow:0 8px 17px #16804530; }
    .share-cancel:hover,.share-send:hover { transform:translateY(-1px); box-shadow:0 9px 18px #57314d22; }
    :is(.share-close,.share-cancel,.share-send):focus-visible { outline:3px solid #a52f8655; outline-offset:3px; }
    @keyframes qr-card-arrive { from { opacity:0; transform:translateY(12px) scale(.985); } to { opacity:1; transform:translateY(0) scale(1); } }
    @keyframes qr-ring-turn { to { transform:rotate(360deg); } }
    @keyframes qr-glow { 0%,100% { transform:scale(.9); opacity:.7; } 50% { transform:scale(1.13); opacity:1; } }
    @media(max-width:600px) { .qr-card { padding:15px; border-radius:21px; }.qr-header h3 { font-size:1.75rem; }.url-preview { font-size:.69rem; }.canvas-box { padding:5px; border-radius:18px; }.canvas-box::before { border-radius:21px; }.canvas-box canvas { width:130px !important; height:130px !important; }.actions { grid-template-columns:repeat(3,minmax(0,1fr)); gap:5px; }.actions :is(.jpg-btn,.copy-btn,.whatsapp-btn) { width:100%; min-height:42px; padding:6px 3px; font-size:.64rem; }.copy-btn::after,.whatsapp-btn span { font-size:.64rem; }.whatsapp-btn { gap:3px; }.share-dialog { padding:25px 19px 19px; }.share-dialog-actions { flex-direction:column-reverse; }.share-cancel,.share-send { justify-content:center; width:100%; min-height:48px; } }
    @media(prefers-reduced-motion:reduce) { .qr-card,.qr-card::before,.qr-card::after,.canvas-box::before { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; } }
  `]
})
export class HeartQrShareComponent implements AfterViewInit, OnChanges {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly document = inject(DOCUMENT);

  @Input() uniqueId = 'default_surprise';
  @ViewChild('qrCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  copied = false;
  shareOpen = false;
  shareMessage = 'I made a little surprise for you!';
  shareTitle = 'A little surprise for you';
  shareError = '';
  shareNotice = '';
  whatsAppUrl = '';

  get launchUrl(): string {
    const route = this.router.createUrlTree(['/launch', this.uniqueId]);
    const path = this.location.prepareExternalUrl(this.router.serializeUrl(route));
    return new URL(path, this.document.baseURI).href;
  }

  async ngOnChanges(changes: SimpleChanges): Promise<void> {
    if (changes['uniqueId']?.firstChange === false) {
      await this.renderQr();
    }
  }

  async ngAfterViewInit(): Promise<void> {
    await this.renderQr();
  }

  async renderQr(): Promise<void> {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    await QRCode.toCanvas(canvas, this.launchUrl, {
      errorCorrectionLevel: 'H',
      margin: 3,
      width: 440,
      color: { dark: '#57213f', light: '#ffffff' }
    });
  }

  downloadPng(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    this.downloadImage(canvas.toDataURL('image/png'), `${this.uniqueId}-qr.png`);
  }

  openShareComposer(): void {
    this.shareError = '';
    this.shareNotice = '';
    this.whatsAppUrl = '';
    this.shareOpen = true;
  }

  closeShareComposer(): void {
    this.shareOpen = false;
    this.shareError = '';
    this.shareNotice = '';
    this.whatsAppUrl = '';
  }

  async shareOnWhatsApp(): Promise<void> {
    const message = this.shareMessage.trim();
    if (!message) {
      this.shareError = 'Add a short message before continuing.';
      return;
    }
    this.shareError = '';
    this.shareNotice = '';
    this.whatsAppUrl = '';
    const text = `${message}
${this.launchUrl}`;
    const filename = `${this.uniqueId}-surprise-qr.png`;
    let imageUrl: string;
    try {
      imageUrl = this.createSharePoster();
    } catch {
      this.whatsAppUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
      this.shareError = 'Could not create the QR image. You can still send the launch link.';
      return;
    }

    try {
      if (navigator.share && navigator.canShare) {
        const png = atob(imageUrl.slice('data:image/png;base64,'.length));
        const bytes = Uint8Array.from(png, character => character.charCodeAt(0));
        const file = new File([bytes], filename, { type: 'image/png' });
        const shareData: ShareData = {
          files: [file],
          title: this.shareTitle.trim() || 'A little surprise for you',
          text
        };
        if (navigator.canShare(shareData)) {
          await navigator.share(shareData);
          this.closeShareComposer();
          return;
        }
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }

    this.whatsAppUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    this.downloadImage(imageUrl, filename);
    this.shareNotice = 'Attach the downloaded QR image in WhatsApp to send it with your message.';
  }

  private createSharePoster(): string {
    const qrCanvas = this.canvasRef?.nativeElement;
    if (!qrCanvas) throw new Error('QR code is not ready');
    const poster = this.document.createElement('canvas');
    poster.width = 1000;
    poster.height = 1320;
    const context = poster.getContext('2d');
    if (!context) throw new Error('Canvas is not available');

    context.fillStyle = '#fff9f8';
    context.fillRect(0, 0, poster.width, poster.height);
    context.strokeStyle = '#e9b8ca';
    context.lineWidth = 5;
    context.strokeRect(25, 25, 950, 1270);
    context.strokeStyle = '#f0d7e0';
    context.lineWidth = 2;
    context.strokeRect(48, 48, 904, 1224);

    context.textAlign = 'center';
    context.fillStyle = '#b45c7a';
    context.font = '42px Georgia, serif';
    context.fillText('♡', 500, 112);

    context.fillStyle = '#75394f';
    context.font = 'bold 54px Georgia, serif';
    this.drawWrappedText(context, this.shareTitle.trim() || 'A little surprise for you', 500, 190, 820, 65, 2);

    context.fillStyle = '#b45c7a';
    context.font = 'italic 30px Georgia, serif';
    context.fillText('Made just for you', 500, 315);

    context.fillStyle = '#76535f';
    context.font = '25px Georgia, serif';
    this.drawWrappedText(context, this.shareMessage.trim(), 500, 375, 790, 37, 2);

    context.fillStyle = '#fff';
    context.strokeStyle = '#e8b4c6';
    context.lineWidth = 3;
    context.beginPath();
    if (typeof context.roundRect === 'function') {
      context.roundRect(150, 455, 700, 700, 24);
    } else {
      context.rect(150, 455, 700, 700);
    }
    context.fill();
    context.stroke();
    context.imageSmoothingEnabled = false;
    context.drawImage(qrCanvas, 205, 510, 590, 590);

    context.fillStyle = '#75394f';
    context.font = 'bold 29px Georgia, serif';
    context.fillText('SCAN TO OPEN YOUR SURPRISE', 500, 1205);
    context.fillStyle = '#b45c7a';
    context.font = 'italic 26px Georgia, serif';
    context.fillText('Made with love  ♥', 500, 1250);

    const imageUrl = poster.toDataURL('image/png');
    if (imageUrl === 'data:,') throw new Error('Image export failed');
    return imageUrl;
  }

  private drawWrappedText(context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number): void {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && context.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line);
    const shownLines = lines.slice(0, maxLines);
    if (lines.length > maxLines && shownLines.length) shownLines[maxLines - 1] = `${shownLines[maxLines - 1].slice(0, 36).trimEnd()}…`;
    shownLines.forEach((item, index) => context.fillText(item, x, y + index * lineHeight));
  }

  private downloadImage(imageUrl: string, filename: string): void {
    const link = this.document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    link.click();
  }

  async copyLink(): Promise<void> {
    await navigator.clipboard?.writeText(this.launchUrl);
    this.copied = true;
    setTimeout(() => (this.copied = false), 2000);
  }
}
