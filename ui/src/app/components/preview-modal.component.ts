import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, faUser, faClock } from '@fortawesome/free-solid-svg-icons';
import { DownloadsService } from '../services/downloads.service';
import { ProbeResult } from '../interfaces';
import { FileSizePipe } from '../pipes';

export interface PreviewModalResult {
  // null means "no quality override" - the caller should fall back to whatever
  // quality was already selected in the main form (used by the error/skip path).
  quality: string | null;
  clipStart: string;
  clipEnd: string;
}

@Component({
  selector: 'app-preview-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, FontAwesomeModule, FileSizePipe],
  template: `
<div class="modal-header">
  <h5 class="modal-title">Video Preview</h5>
  <button type="button" class="btn-close" aria-label="Close" (click)="activeModal.dismiss()"></button>
</div>
<div class="modal-body">
  @if (loading()) {
    <div class="d-flex justify-content-center align-items-center py-5 text-muted">
      <span class="spinner-border spinner-border-sm me-2" role="status"></span>
      Fetching video details...
    </div>
  } @else if (error(); as err) {
    <div class="alert alert-danger mb-3">{{ err }}</div>
    <div class="d-flex justify-content-end gap-2">
      <button type="button" class="btn btn-outline-secondary" (click)="activeModal.dismiss()">Close</button>
      <button type="button" class="btn btn-primary" (click)="downloadAnyway()">
        <fa-icon [icon]="faDownload" class="me-1" />Download Anyway
      </button>
    </div>
  } @else if (result(); as r) {
    <div class="d-flex gap-3 mb-3">
      @if (r.thumbnail) {
        <img [src]="r.thumbnail" class="rounded flex-shrink-0" style="width:160px;height:90px;object-fit:cover;" alt="">
      }
      <div class="flex-grow-1 overflow-hidden">
        <div class="fw-semibold text-truncate" [title]="r.title">{{ r.title }}</div>
        @if (r.uploader) {
          <div class="text-muted small"><fa-icon [icon]="faUser" class="me-1" />{{ r.uploader }}</div>
        }
        @if (r.duration) {
          <div class="text-muted small"><fa-icon [icon]="faClock" class="me-1" />{{ formatDuration(r.duration) }}</div>
        }
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label">Quality</label>
      @if (r.qualities && r.qualities.length > 0) {
        <div class="list-group">
          @for (q of r.qualities; track q.format_id) {
            <button type="button"
              class="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
              [class.active]="selectedQuality() === q.height"
              (click)="selectedQuality.set(q.height)">
              <span>{{ q.label }}</span>
              <span>
                @if (q.size) {
                  {{ q.size | fileSize }}
                  @if (q.is_estimate) { <small class="ms-1 opacity-75">(estimated)</small> }
                } @else {
                  <small class="opacity-75">size unknown</small>
                }
              </span>
            </button>
          }
        </div>
      } @else {
        <div class="text-muted small">No per-quality size data available for this site - the "Best available" default will be used.</div>
      }
    </div>

    <div class="row g-2 mb-3">
      <div class="col-6">
        <label class="form-label">Clip start</label>
        <input class="form-control" name="previewClipStart" [(ngModel)]="clipStart" placeholder="e.g. 2:26">
      </div>
      <div class="col-6">
        <label class="form-label">Clip end</label>
        <input class="form-control" name="previewClipEnd" [(ngModel)]="clipEnd" placeholder="e.g. 3:24">
      </div>
    </div>

    <div class="d-flex justify-content-end gap-2">
      <button type="button" class="btn btn-outline-secondary" (click)="activeModal.dismiss()">Cancel</button>
      <button type="button" class="btn btn-primary" (click)="startDownload()">
        <fa-icon [icon]="faDownload" class="me-1" />Start Download
      </button>
    </div>
  }
</div>
`,
})
export class PreviewModalComponent implements OnInit {
  readonly activeModal = inject(NgbActiveModal);
  private readonly downloads = inject(DownloadsService);

  // Set by the caller on componentInstance right after NgbModal.open() - read
  // in ngOnInit, which Angular only runs on the next CD tick, after those
  // assignments have already landed (the standard ng-bootstrap idiom).
  url = '';
  clipStart = '';
  clipEnd = '';

  loading = signal(true);
  error = signal<string | null>(null);
  result = signal<ProbeResult | null>(null);
  selectedQuality = signal<number | null>(null);

  protected readonly faDownload = faDownload;
  protected readonly faUser = faUser;
  protected readonly faClock = faClock;

  ngOnInit() {
    this.downloads.probe(this.url).subscribe((res) => {
      this.loading.set(false);
      if (res.status !== 'ok') {
        this.error.set(res.msg || 'Could not fetch video details for this URL.');
        return;
      }
      this.result.set(res);
      if (res.qualities?.length) {
        this.selectedQuality.set(res.qualities[0].height);
      }
    });
  }

  formatDuration(totalSeconds: number): string {
    const s = Math.floor(totalSeconds % 60);
    const m = Math.floor(totalSeconds / 60) % 60;
    const h = Math.floor(totalSeconds / 3600);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  }

  downloadAnyway() {
    this.activeModal.close({ quality: null, clipStart: this.clipStart, clipEnd: this.clipEnd } satisfies PreviewModalResult);
  }

  startDownload() {
    const height = this.selectedQuality();
    this.activeModal.close({
      quality: height != null ? String(height) : null,
      clipStart: this.clipStart,
      clipEnd: this.clipEnd,
    } satisfies PreviewModalResult);
  }
}
