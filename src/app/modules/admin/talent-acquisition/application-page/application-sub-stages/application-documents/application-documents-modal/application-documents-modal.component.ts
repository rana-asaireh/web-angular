import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ApplicantDocument } from '@shared/models/applicant';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-application-documents-modal',
	templateUrl: './application-documents-modal.component.html',
	styleUrls: ['./application-documents-modal.component.scss'],
})
export class ApplicationDocumentsModalComponent {
	@Input() documents: ApplicantDocument[] = [];
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.documents',
		isSubmitButtonShown: false,
	};

	constructor(public modal: NgbActiveModal) {}
}
