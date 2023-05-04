import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Applicant } from '@shared/models/applicant';
import { DynamicDocument } from '@shared/models/dynamic-document.model';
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

	validateRequiredInputs(): boolean {
		const controlNames = new Set();
		const filledControlNames = new Set();
		document
			.querySelector('#dynamic-document form')
			?.querySelectorAll('[required]')
			.forEach((input: any) => {
				if (
					(['radio', 'checkbox'].includes(input.type) && input.checked) ||
					(!['radio', 'checkbox'].includes(input.type) && input.value)
				) {
					filledControlNames.add(input.name);
				}
				controlNames.add(input.name);
			});
		return controlNames.size === filledControlNames.size;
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
			if (!this.validateRequiredInputs()) {
				this.toastService.show(this.translationService.instant('talent_acquisition.fill_required_fields'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				return;
			}
			result.document_content = this.dynamicDocumentService.fillInputsWithValues(
				document.getElementById('dynamic-document')?.outerHTML || '',
				[value],
			);
		}
		result.answer = [value];
		this.activeModal.close(result);
	}
}
