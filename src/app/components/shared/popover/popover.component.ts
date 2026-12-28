import { Component, signal } from '@angular/core';
import { ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';

const DEFAULT_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
  { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 6 },
];

/**
 * Generic anchored dropdown/popover. Project a trigger with `trigger` and
 * the panel content with `panel`; this component owns open/close state and
 * CDK Overlay positioning/backdrop so every dropdown in the app behaves
 * consistently (model select, tools menu, theme picker, item menus, ...).
 */
@Component({
  selector: 'app-popover',
  standalone: true,
  imports: [OverlayModule],
  template: `
    <div cdkOverlayOrigin #origin="cdkOverlayOrigin" (click)="toggle()">
      <ng-content select="[trigger]" />
    </div>
    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="open()"
      [cdkConnectedOverlayHasBackdrop]="true"
      cdkConnectedOverlayBackdropClass="cdk-overlay-transparent-backdrop"
      [cdkConnectedOverlayPositions]="positions"
      (backdropClick)="close()"
      (detach)="close()"
    >
      <div class="surface rounded-[var(--radius-md)] shadow-xl py-1.5 animate-in" (click)="close()">
        <ng-content select="[panel]" />
      </div>
    </ng-template>
  `,
})
export class PopoverComponent {
  readonly open = signal(false);
  readonly positions = DEFAULT_POSITIONS;

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }
}
