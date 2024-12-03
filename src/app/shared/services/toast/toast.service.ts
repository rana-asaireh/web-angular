import { Injectable, TemplateRef } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
	toasts: any[] = [];

	show(toastMessage: string | TemplateRef<any>, options: any = {}): void {
		this.toasts.push({ toastMessage, autohide: true, ...options });
	}

	remove(toast: any): void {
		this.toasts = this.toasts.filter(t => t !== toast);
	}

	showSuccessMessage({ toastMessage }: { toastMessage: string }): void {
		this.show(toastMessage, { classname: 'bg-success text-light' });
	}
}
