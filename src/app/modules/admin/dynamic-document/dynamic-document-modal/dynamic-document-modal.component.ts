import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Applicant } from '@shared/models/applicant';
import { DynamicDocument } from '@shared/models/dynamic-document.model';
import { DynamicDocumentInputAnswer } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { ToastService } from '@shared/services/toast/toast.service';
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
	modalSchema: ModalWrapper = { isSubmitButtonShown: false };

	constructor(
		public activeModal: NgbActiveModal,
		private dynamicDocumentService: DynamicDocumentService,
		private toastService: ToastService,
		private translationService: TranslateService,
	) {}

	ngOnInit(): void {
		this.loadDocumentContent();
	}

	loadDocumentContent(): void {
		if (this.checkListItem) {
			const projectLocations = this.checkListItem?.project_locations;
			this.dynamicDocumentService
				.prepareDynamicDocumentContent(
					this.checkListItem.input_definition?.dynamic_document || '',
					this.application,
					this.checkListItem?.input_definition?.answer,
					this.currentStage,
					this.hospital,
					projectLocations,
				)
				.subscribe((data: DynamicDocument) => {
					this.dynamicDocument = data;
					this.modalSchema = {
						...this.modalSchema,
						title: this.dynamicDocument?.name,
					};

					setTimeout(() => {
						if (this.readOnly) {
							this.disableInputs();
						}
						this.dynamicDocumentService.initializeUploadInputs({
							answer: (this.checkListItem?.input_definition
								?.answer as any) as DynamicDocumentInputAnswer[],
						});
					}, 0);
				});
		}
	}

	disableInputs(): void {
		const inputs = document
			.querySelector('hyr-html-preview')
			?.shadowRoot?.querySelectorAll('form input,form textarea,form select');
		inputs?.forEach(input => {
			input.setAttribute('disabled', 'disabled');
		});
	}

	validateRequiredInputs(): boolean {
		let inputsHasValue = true;
		document
			.querySelector('hyr-html-preview')
			?.shadowRoot?.querySelector('form')
			?.querySelectorAll('[required]')
			.forEach((data: any) => {
				if (data.validity.valueMissing) {
					inputsHasValue = false;
				}
			});
		return inputsHasValue;
	}

	saveDocument(submit = false): void {
		const form = document.querySelector('hyr-html-preview')?.shadowRoot?.querySelector('form') as HTMLFormElement;
		const value = {};
		const result: { answer: any; document_content?: string } = { answer: [] };
		if (form) {
			const formData: any = new FormData(form);
			for (const record of formData.entries()) {
				value[record[0]] = record[1];
			}
		}

		if (submit) {
			if (!this.validateRequiredInputs()) {
				this.toastService.show(this.translationService.instant('talent_acquisition.fill_required_fields'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				return;
			}
			result.document_content = this.dynamicDocumentService.fillInputsWithValues(
				`<div id='dynamic-document'>${
					(document.querySelector('hyr-html-preview')?.shadowRoot as any)?.innerHTML || ''
				}</div>`,
				[value],
			);
		}
		result.answer = [value];
		this.activeModal.close(result);
	}
}
