import { Component } from '@angular/core';
import { ToastService } from '../../services/toast/toast.service';

@Component({
	selector: 'hyr-toasts-container',
	template: `
		<ngb-toast
			*ngFor="let toast of toastService.toasts"
			[class]="toast.classname"
			[autohide]="true"
			[delay]="toast.delay || 5000"
			(hidden)="toastService.remove(toast)"
		>
			<ng-template [ngIf]="toast.html" [ngIfElse]="text">
				<div [innerHTML]="toast.textOrTpl"></div>
			</ng-template>

			<ng-template #text>{{ toast.textOrTpl | translate }}</ng-template>
		</ngb-toast>
	`,
	// host: { '[class.ngb-toasts]': 'true' },
})
export class ToastsContainerComponent {
	constructor(public toastService: ToastService) {}
}
