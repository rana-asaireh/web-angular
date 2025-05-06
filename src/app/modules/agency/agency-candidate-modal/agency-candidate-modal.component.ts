import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-agency-candidate-modal',
	templateUrl: './agency-candidate-modal.component.html',
	styleUrls: ['./agency-candidate-modal.component.scss'],
})
export class AgencyCandidateModalComponent {
	@Input() jobId!: string;
	@Output() closeModal = new EventEmitter();
	modelSchema: ModalWrapper = {
		title: 'settings.agency_candidates',
		isSubmitButtonShown: false,
		scrollable: false,
	};
}
