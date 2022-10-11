import { Component } from '@angular/core';
import { ToastService } from '../../../../services/toast/toast.service';

@Component({
	selector: 'hyr-toasts-container',
	templateUrl: './toast.component.html',
	styleUrls: ['./toast.component.scss'],
})
export class ToastsContainerComponent {
	constructor(public toastService: ToastService) {}
}
