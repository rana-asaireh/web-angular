import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AssessmentSubmission } from '@shared/models/assessment.model';

@Component({
	selector: 'hyr-assessment-history-modal',
	templateUrl: './assessment-history-modal.component.html',
	styleUrls: ['./assessment-history-modal.component.scss'],
})
export class AssessmentHistoryModalComponent {
	@Input() assessmentSubmissionHistory: AssessmentSubmission[] = [];

	constructor(public modal: NgbActiveModal) {}
}
