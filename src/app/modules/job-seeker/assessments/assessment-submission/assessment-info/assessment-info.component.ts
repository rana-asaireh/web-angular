import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SUBMISSION_STATUS } from '@shared/constants/stages';
import { AssessmentSubmission } from '@shared/models/assessment.model';

@Component({
	selector: 'hyr-assessment-info',
	templateUrl: './assessment-info.component.html',
	styleUrls: ['./assessment-info.component.scss'],
})
export class AssessmentInfoComponent implements OnInit {
	@Input() submission!: AssessmentSubmission;
	@Input() status!: typeof SUBMISSION_STATUS;
	@Input() alignItems: 'align-items-end' | 'align-items-center' = 'align-items-end';
	@Output() assessmentCompleted = new EventEmitter();
	constructor() {}
	ngOnInit(): void {}
}
