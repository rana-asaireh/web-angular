import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-ai-cv-download-options-modal',
	templateUrl: './ai-cv-download-options-modal.component.html',
	styleUrls: ['./ai-cv-download-options-modal.component.scss'],
})
export class AiCvDownloadOptionsModalComponent {
	constructor(public modal: NgbActiveModal) {}

	downloadCV(language: { language: string }) {
		this.modal.close(language.language);
	}
}
