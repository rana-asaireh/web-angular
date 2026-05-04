import { Component, Input } from '@angular/core';
import { APPLICATION_PAYMENT_STATE, ApplicationPaymentState } from '@shared/constants/jobs';

@Component({
	selector: 'hyr-application-payment-status',
	templateUrl: './application-payment-status.component.html',
})
export class ApplicationPaymentStatusComponent {
	@Input() paymentState?: ApplicationPaymentState;

	get isPending(): boolean {
		return this.paymentState === APPLICATION_PAYMENT_STATE.PAYMENT_PENDING;
	}
}
