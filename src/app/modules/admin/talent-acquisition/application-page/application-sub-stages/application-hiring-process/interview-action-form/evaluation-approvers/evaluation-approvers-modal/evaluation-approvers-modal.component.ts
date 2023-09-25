import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { EVALUATION_APPROVAL_STATUS } from '@shared/constants/general';
import { InterviewGETModel } from '@shared/models/interview.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-evaluation-approvers-modal',
	templateUrl: './evaluation-approvers-modal.component.html',
	styleUrls: ['./evaluation-approvers-modal.component.scss'],
})
export class EvaluationApproversModalComponent implements OnInit {
	@Input() editableMode = true;
	@Input() interview?: InterviewGETModel;
	@Output() refreshApplicant: EventEmitter<void> = new EventEmitter();
	modalSchema: ModalWrapper = { title: 'talent_acquisition.approvers', isSubmitButtonShown: false };
	EVALUATION_APPROVAL_STATUS = EVALUATION_APPROVAL_STATUS;

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {
		console.log('interview', this.interview);
	}
}
