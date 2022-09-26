import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InterviewGETModel } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-evaluation-approvers-modal',
	templateUrl: './evaluation-approvers-modal.component.html',
	styleUrls: ['./evaluation-approvers-modal.component.scss'],
})
export class EvaluationApproversModalComponent {
	@Input() editableMode = true;
	@Input() interview?: InterviewGETModel;
	@Output() refreshApplicant: EventEmitter<void> = new EventEmitter();
	constructor(public modal: NgbActiveModal) {}
}
