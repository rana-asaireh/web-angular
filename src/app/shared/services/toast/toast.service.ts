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

	showToastMessage({ message, isWarning = false }: { message: string; isWarning?: boolean }): void {
		this.show(message, { classname: `${isWarning ? 'bg-danger' : 'bg-success'} text-light` });
	}
}
