import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InterviewGETModel } from '@shared/models/interview.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-evaluation-approvers-modal',
	templateUrl: './evaluation-approvers-modal.component.html',
	styleUrls: ['./evaluation-approvers-modal.component.scss'],
})
export class EvaluationApproversModalComponent {
	@Input() editableMode = true;
	@Input() interview?: InterviewGETModel;
	@Output() refreshApplicant: EventEmitter<void> = new EventEmitter();
	modalSchema: ModalWrapper = { title: 'talent_acquisition.approvers', isSubmitButtonShown: false, type: 'info' };

	constructor(public modal: NgbActiveModal) {}
}
