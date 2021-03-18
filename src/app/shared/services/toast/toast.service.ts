import { Injectable, TemplateRef } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
	toasts: any[] = [];

	show(textOrTpl: string | TemplateRef<any>, options: any = {}): void {
		this.toasts.push({ textOrTpl, autohide: true, ...options });
	}

	remove(toast: any): void {
		this.toasts = this.toasts.filter(t => t !== toast);
	}
}
