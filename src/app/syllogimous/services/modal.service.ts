import { Dialog, DialogModule, DialogRef } from '@angular/cdk/dialog';
import { ComponentType } from '@angular/cdk/portal';
import { DOCUMENT } from '@angular/common';
import { createNgModule, Inject, Injectable, Injector, TemplateRef } from '@angular/core';

/** Dialogs are provided locally so callers do not depend on a particular application module. */
@Injectable({ providedIn: 'root' })
export class ModalService {
    private dialog: Dialog;

    constructor(injector: Injector, @Inject(DOCUMENT) document: Document) {
        this.dialog = createNgModule(DialogModule, injector).injector.get(Dialog);
        // CDK overlay positioning is normally installed as a global stylesheet. Keep it
        // local to this service because the application does not import that stylesheet.
        if (!document.getElementById('syllogimous-dialog-styles')) {
            const style = document.createElement('style');
            style.id = 'syllogimous-dialog-styles';
            style.textContent = `
                .cdk-overlay-container { position: fixed; z-index: 1055; inset: 0; pointer-events: none; }
                .cdk-global-overlay-wrapper { display: flex; position: absolute; z-index: 1055; inset: 0; pointer-events: none; }
                .cdk-overlay-pane { position: absolute; display: flex; max-width: 100%; max-height: 100%; pointer-events: auto; z-index: 1055; }
                .cdk-overlay-backdrop { position: absolute; inset: 0; z-index: 1054; pointer-events: auto; background: rgba(0,0,0,.5); }
                .cdk-global-scrollblock { position: fixed; width: 100%; overflow-y: scroll; }
                .cdk-visually-hidden { position: absolute !important; height: 1px; width: 1px; overflow: hidden; clip: rect(1px, 1px, 1px, 1px); white-space: nowrap; }
                .syllogimous-dialog { position: absolute; display: block; width: min(500px, calc(100vw - 2rem)); max-height: calc(100vh - 2rem); overflow: auto; }
                .syllogimous-dialog cdk-dialog-container { display: block; outline: 0; }
            `;
            document.head.appendChild(style);
        }
    }

    open<C>(content: ComponentType<C>, label: string): DialogRef<unknown, C>;
    open(content: TemplateRef<any>, label: string): DialogRef<unknown, any>;
    open(content: ComponentType<any> | TemplateRef<any>, label: string): DialogRef<unknown, any> {
        return this.dialog.open(content, {
            ariaLabel: label,
            ariaModal: true,
            panelClass: ['syllogimous-dialog', 'modal-dialog', 'modal-content'],
            closeOnNavigation: false,
        });
    }
}
