import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';

import { Applicant, InterviewSlotGET } from '@shared/models/applicant';

@Component({
	selector: 'hyr-interview-slot-details-with-action',
	templateUrl: './interview-slot-details-with-action.component.html',
	styleUrls: ['./interview-slot-details-with-action.component.scss'],
})
export class InterviewSlotDetailsWithActionComponent {
	@Input() interviewForm: FormGroup = new FormGroup({});
	@Input() interviewSlot!: InterviewSlotGET;
	@Input() application!: Applicant;
	@Input() editableMode = true;
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();

	constructor() {}
}
