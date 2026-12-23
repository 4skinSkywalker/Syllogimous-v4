import { DOCUMENT } from '@angular/common';
import { Directive, ElementRef, EmbeddedViewRef, HostListener, Inject, Input, OnChanges, OnDestroy, Renderer2, TemplateRef, ViewContainerRef } from '@angular/core';

let nextTooltipId = 0;

/** A tooltip for text or an ng-template. Triggers may be hover, focus and/or click. */
@Directive({ selector: '[appTooltip]', exportAs: 'appTooltip' })
export class AccessibleTooltipDirective implements OnChanges, OnDestroy {
    @Input() appTooltip: string | TemplateRef<unknown> | null | undefined;
    @Input() tooltipTriggers = 'hover focus';
    @Input() tooltipContainer: 'body' | null = null;

    private readonly id = `app-tooltip-${nextTooltipId++}`;
    private tooltip?: HTMLElement;
    private view?: EmbeddedViewRef<unknown>;
    private unlisten: Array<() => void> = [];
    private hoveringHost = false;
    private hoveringTooltip = false;
    private focused = false;
    private clicked = false;
    private dismissed = false;
    private addedTabindex = false;
    private labelControl?: HTMLElement;
    private controlUnlisten: Array<() => void> = [];
    private closeTimer?: ReturnType<typeof setTimeout>;

    constructor(
        private readonly element: ElementRef<HTMLElement>,
        private readonly renderer: Renderer2,
        private readonly viewContainer: ViewContainerRef,
        @Inject(DOCUMENT) private readonly document: Document
    ) {}

    ngOnChanges(): void {
        const host = this.element.nativeElement;
        const control = host.tagName === 'LABEL' ? (host as HTMLLabelElement).control as HTMLElement | null : null;
        if (control !== (this.labelControl || null)) {
            this.close();
            this.controlUnlisten.forEach(unlisten => unlisten());
            this.controlUnlisten = [];
            this.labelControl = control || undefined;
            if (control && !host.contains(control)) {
                this.controlUnlisten.push(
                    this.renderer.listen(control, 'focusin', () => this.onFocus()),
                    this.renderer.listen(control, 'focusout', (event: FocusEvent) => this.onBlur(event))
                );
            }
        }
        if (!this.addedTabindex && host.tagName !== 'LABEL' && !host.hasAttribute('tabindex') && !host.matches('a[href], button, input, select, textarea, [contenteditable="true"]')) {
            this.renderer.setAttribute(host, 'tabindex', '0');
            this.addedTabindex = true;
        }
        if (this.tooltip) {
            this.close();
            this.update();
        }
    }

    @HostListener('mouseenter') onMouseEnter(): void {
        if (this.hasTrigger('hover')) { this.hoveringHost = true; this.dismissed = false; this.update(); }
    }
    @HostListener('mouseleave') onMouseLeave(): void {
        this.hoveringHost = false;
        this.scheduleUpdate();
    }
    @HostListener('focusin') onFocus(): void {
        if (this.hasTrigger('focus')) { this.focused = true; this.dismissed = false; this.update(); }
    }
    @HostListener('focusout', ['$event']) onBlur(event: FocusEvent): void {
        if (!this.element.nativeElement.contains(event.relatedTarget as Node | null)) { this.focused = false; this.update(); }
    }
    @HostListener('click') onClick(): void {
        if (this.hasTrigger('click')) { this.clicked = !this.clicked; this.dismissed = false; this.update(); }
    }
    @HostListener('keydown', ['$event']) onKeydown(event: KeyboardEvent): void {
        if (this.hasTrigger('click') && (event.key === 'Enter' || event.key === ' ') && !this.element.nativeElement.matches('button, input, select, textarea, a[href]')) {
            event.preventDefault();
            this.onClick();
        }
    }

    ngOnDestroy(): void {
        this.close();
        this.controlUnlisten.forEach(unlisten => unlisten());
        if (this.closeTimer) { clearTimeout(this.closeTimer); }
        if (this.addedTabindex) { this.renderer.removeAttribute(this.element.nativeElement, 'tabindex'); }
    }

    private hasTrigger(trigger: string): boolean { return this.tooltipTriggers.split(/\s+/).includes(trigger); }
    private scheduleUpdate(): void {
        if (this.closeTimer) { clearTimeout(this.closeTimer); }
        this.closeTimer = setTimeout(() => this.update(), 100);
    }
    private update(): void {
        if (!this.dismissed && this.appTooltip && (this.hoveringHost || this.hoveringTooltip || this.focused || this.clicked)) {
            if (!this.tooltip) { this.open(); }
        } else { this.close(); }
    }
    private open(): void {
        const host = this.element.nativeElement;
        const tooltip = this.renderer.createElement('div') as HTMLElement;
        this.tooltip = tooltip;
        this.renderer.setAttribute(tooltip, 'id', this.id);
        this.renderer.setAttribute(tooltip, 'role', 'tooltip');
        this.renderer.addClass(tooltip, 'tooltip');
        this.renderer.addClass(tooltip, 'show');
        this.renderer.setStyle(tooltip, 'position', 'fixed');
        this.renderer.setStyle(tooltip, 'z-index', '1080');
        this.renderer.setStyle(tooltip, 'pointer-events', 'auto');
        const inner = this.renderer.createElement('div') as HTMLElement;
        this.renderer.addClass(inner, 'tooltip-inner');
        this.renderer.appendChild(tooltip, inner);
        if (this.appTooltip instanceof TemplateRef) {
            this.view = this.viewContainer.createEmbeddedView(this.appTooltip);
            this.view.detectChanges();
            this.view.rootNodes.forEach(node => this.renderer.appendChild(inner, node));
        } else {
            this.renderer.appendChild(inner, this.renderer.createText(this.appTooltip || ''));
        }
        this.renderer.appendChild(this.tooltipContainer === 'body' ? this.document.body : host.parentElement || this.document.body, tooltip);
        const target = this.labelControl || host;
        const describedBy = (target.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
        this.renderer.setAttribute(target, 'aria-describedby', [...describedBy, this.id].join(' '));
        this.position();
        this.unlisten.push(
            this.renderer.listen(tooltip, 'mouseenter', () => { this.hoveringTooltip = true; }),
            this.renderer.listen(tooltip, 'mouseleave', () => { this.hoveringTooltip = false; this.scheduleUpdate(); }),
            this.renderer.listen(this.document, 'keydown', (event: KeyboardEvent) => {
                if (event.key === 'Escape') { this.dismissed = true; this.clicked = false; this.close(); }
            }),
            this.renderer.listen(this.document, 'click', (event: MouseEvent) => {
                if (this.clicked && !host.contains(event.target as Node) && !tooltip.contains(event.target as Node)) { this.clicked = false; this.update(); }
            }),
            this.renderer.listen('window', 'resize', () => this.position())
        );
        const reposition = () => this.position();
        this.document.addEventListener('scroll', reposition, true);
        this.unlisten.push(() => this.document.removeEventListener('scroll', reposition, true));
    }
    private position(): void {
        if (!this.tooltip) { return; }
        const host = this.element.nativeElement.getBoundingClientRect();
        const box = this.tooltip.getBoundingClientRect();
        const width = this.document.documentElement.clientWidth;
        const left = Math.max(0, Math.min(host.left + (host.width - box.width) / 2, width - box.width));
        const top = host.top >= box.height + 8 ? host.top - box.height - 8 : host.bottom + 8;
        this.renderer.setStyle(this.tooltip, 'left', `${left}px`);
        this.renderer.setStyle(this.tooltip, 'top', `${top}px`);
    }
    private close(): void {
        if (!this.tooltip) { return; }
        this.unlisten.forEach(unlisten => unlisten());
        this.unlisten = [];
        this.renderer.removeChild(this.tooltip.parentNode, this.tooltip);
        this.tooltip = undefined;
        this.view?.destroy();
        this.view = undefined;
        this.hoveringTooltip = false;
        const target = this.labelControl || this.element.nativeElement;
        const ids = (target.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== this.id);
        if (ids.length) { this.renderer.setAttribute(target, 'aria-describedby', ids.join(' ')); }
        else { this.renderer.removeAttribute(target, 'aria-describedby'); }
    }
}
