import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { DynamicDocument } from '@shared/models/dynamic-document.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { DynamicDocumentService } from 'src/app/modules/admin/dynamic-document/dynamic-document.service';

@Component({
	selector: 'hyr-dynamic-document-modal',
	templateUrl: './dynamic-document-modal.component.html',
	styleUrls: ['./dynamic-document-modal.component.scss'],
})
export class DynamicDocumentModalComponent implements OnInit {
	@Input() checkListItem?: CheckListItem;
	@Input() application!: Applicant;
	@Input() readOnly = false;
	@Input() currentStage!: Stage;
	@Input() hospital?: string;
	dynamicDocument?: DynamicDocument;
	modalSchema: ModalWrapper = { title: this.dynamicDocument?.name, type: 'submit', submitDisabled: false };

	constructor(public activeModal: NgbActiveModal, private dynamicDocumentService: DynamicDocumentService) {}

	ngOnInit(): void {
		this.loadDocumentContent();
	}

	loadDocumentContent(): void {
		if (this.checkListItem) {
			this.dynamicDocumentService
				.prepareDynamicDocumentContent(
					this.checkListItem.input_definition?.dynamic_document || '',
					this.application,
					this.checkListItem?.input_definition?.answer,
					this.currentStage,
					this.hospital,
				)
				.subscribe((data: DynamicDocument) => {
					this.dynamicDocument = data;
					setTimeout(() => {
						if (this.readOnly) {
							this.disableInputs();
						}
					}, 0);
				});
		}
	}

	disableInputs(): void {
		const inputs = document.querySelectorAll(
			'#dynamic-document form input,#dynamic-document form textarea,#dynamic-document form select',
		);
		inputs.forEach(input => {
			input.setAttribute('disabled', 'disabled');
		});
	}

	saveDocument(submit = false): void {
		const form = document.querySelector('#dynamic-document form') as HTMLFormElement;
		const value = {};
		const result: { answer: any; document_content?: string } = { answer: [] };
		if (form) {
			const formData: any = new FormData(form);
			for (const record of formData.entries()) {
				value[record[0]] = record[1];
			}
		}

		if (submit) {
			result.document_content = this.dynamicDocumentService.fillInputsWithValues(
				document.getElementById('dynamic-document')?.outerHTML || '',
				[value],
			);
		}
		result.answer = [value];
		this.activeModal.close(result);
	}
}
