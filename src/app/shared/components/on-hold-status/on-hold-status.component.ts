import { Component, Input } from '@angular/core';
import { OnHold } from '@shared/models/applicant';

@Component({
	selector: 'hyr-on-hold-status',
	templateUrl: './on-hold-status.component.html',
	styleUrls: ['./on-hold-status.component.scss'],
})
export class OnHoldStatusComponent {
	@Input() onHold?: OnHold;
	@Input() withBorder = true;
}
