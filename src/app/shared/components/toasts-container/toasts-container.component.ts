import { Component, DoCheck, OnDestroy, TemplateRef } from '@angular/core';
import { ToastService } from '../../../services/toast.service';

@Component({
	selector: 'app-toasts',
	templateUrl: "./toasts-container.component.html",
	styleUrls: [ "./toasts-container.component.css" ]
})
export class ToastsContainer implements DoCheck, OnDestroy {
	private timers = new Map<any, ReturnType<typeof setTimeout>>();
	
	constructor(public toastService: ToastService) {}

	isTemplate(toast: any) {
		return toast.textOrTpl instanceof TemplateRef;
	}

	ngDoCheck() {
		const toasts = this.toastService.toasts;
		for (const [toast, timer] of this.timers) {
			if (!toasts.includes(toast)) {
				clearTimeout(timer);
				this.timers.delete(toast);
			}
		}
		for (const toast of toasts) {
			if (!this.timers.has(toast) && ['top-left', 'top-right', 'bottom-left', 'bottom-right'].includes(toast.position)) {
				this.timers.set(toast, setTimeout(() => {
					this.timers.delete(toast);
					this.toastService.remove(toast);
				}, toast.delay || 5000));
			}
		}
	}

	ngOnDestroy() {
		for (const timer of this.timers.values()) clearTimeout(timer);
		this.timers.clear();
	}

	deleteToast(toast: any) {
		const timer = this.timers.get(toast);
		if (timer !== undefined) clearTimeout(timer);
		this.timers.delete(toast);
		this.toastService.remove(toast);
	}

	filterToasts(position: "top-left" | "top-right" | "bottom-left" | "bottom-right") {
		return this.toastService.toasts.filter(t => t.position === position)
	}

	trackById(index: number, toast: { guid: string }): string {
		return toast.guid;
	}
}
