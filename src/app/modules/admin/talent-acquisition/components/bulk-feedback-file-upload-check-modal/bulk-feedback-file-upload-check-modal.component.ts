import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BulkFeedbackFileUploadCandidatesEmailListCheck } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-bulk-feedback-file-upload-check-modal',
	templateUrl: './bulk-feedback-file-upload-check-modal.component.html',
	styleUrls: ['./bulk-feedback-file-upload-check-modal.component.scss'],
})
export class BulkFeedbackFileUploadCheckModalComponent {
	@Input() candidatesEmailListCheck!: BulkFeedbackFileUploadCandidatesEmailListCheck;
	@Output() closeModal = new EventEmitter<any>();
	formatted: [string, string[]] = ['', ['']];

	constructor(private activeModal: NgbActiveModal) {}

	submitClick(): void {
		this.activeModal.close(true);
	}

	closeModalClick(): void {
		this.activeModal.close(false);
		this.closeModal.emit();
	}
}
