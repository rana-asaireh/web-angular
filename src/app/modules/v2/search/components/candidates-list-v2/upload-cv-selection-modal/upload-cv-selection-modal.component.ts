import { Component, EventEmitter, Output } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { QueueCvPopulatingMessageContent } from '@shared/models/socket.model';

@Component({
	selector: 'hyr-upload-cv-selection-modal',
	templateUrl: './upload-cv-selection-modal.component.html',
	styleUrls: ['./upload-cv-selection-modal.component.scss'],
})
export class UploadCvSelectionModalComponent {
	@Output() shouldOpenManualUpload = new EventEmitter();
	@Output() cvPopulated = new EventEmitter();
	@Output() isPopulatingCv = new EventEmitter<boolean>();
	@Output() closeModal = new EventEmitter();

	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.upload_cv',
		isSubmitButtonShown: false,
		isCloseButtonShown: true,
		scrollable: false,
	};

	handleManualFill(): void {
		this.shouldOpenManualUpload.emit();
	}

	handleCvPopulated(event: { queueCvPopulatingMessageContent: QueueCvPopulatingMessageContent }): void {
		this.cvPopulated.emit(event);
	}

	handleIsPopulatingCv(value: boolean): void {
		this.isPopulatingCv.emit(value);
	}
}
