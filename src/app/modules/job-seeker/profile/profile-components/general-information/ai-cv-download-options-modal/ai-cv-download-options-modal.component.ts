import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-ai-cv-download-options-modal',
	templateUrl: './ai-cv-download-options-modal.component.html',
	styleUrls: ['./ai-cv-download-options-modal.component.scss'],
})
export class AiCvDownloadOptionsModalComponent {
	modalSchema: ModalWrapper = {
		title: 'job_seeker.ai_powered_cv_download',
		isSubmitButtonShown: false,
	};

	constructor(public modal: NgbActiveModal) {}

	downloadCV(language: { language: string }) {
		this.modal.close(language.language);
	}
}
