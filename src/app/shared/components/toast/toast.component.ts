import { Component } from '@angular/core';
import { ToastService } from '../../services/toast/toast.service';

@Component({
	selector: 'hyr-toasts-container',
	template: `
		<ngb-toast
			*ngFor="let toast of toastService.toasts"
			[class]="toast.classname"
			[delay]="toast.delay || 5000"
			(hidden)="toastService.remove(toast)"
			[autohide]="toast.autohide"
			(mouseenter)="toast.autohide = false"
			(mouseleave)="toast.autohide = true"
			(hide)="toast.autohide = true"
		>
			<ng-template [ngIf]="toast.html" [ngIfElse]="text">
				<div [innerHTML]="toast.textOrTpl"></div>
			</ng-template>

			<ng-template #text>{{ toast.textOrTpl | translate }}</ng-template>
		</ngb-toast>
	`,
})
export class ToastsContainerComponent {
	constructor(public toastService: ToastService) {}
}
