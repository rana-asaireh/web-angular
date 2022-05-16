import { Component } from '@angular/core';
import { REJECTION_REASON } from '@shared/constants';

@Component({
	selector: 'hyr-rejection-reasons',
	templateUrl: './rejection-reasons.component.html',
	styleUrls: ['./rejection-reasons.component.scss'],
})
export class RejectionReasonsComponent {
	rejectionReason = REJECTION_REASON;

	constructor() {}
}
