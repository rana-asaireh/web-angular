import { Component, Input } from '@angular/core';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';

@Component({
	selector: 'hyr-nominee-card',
	templateUrl: './nominee-card.component.html',
	styleUrls: ['./nominee-card.component.scss'],
})
export class NomineeCardComponent {
	@Input() jobSubmitV2Service!: JobSubmitV2Service;
	constructor() {}
}
