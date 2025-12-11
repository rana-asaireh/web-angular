import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { SignatureModalComponent } from '@shared/components/signature-modal/signature-modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Applicant } from '@shared/models/applicant';
import { DynamicDocument, SignatureData } from '@shared/models/dynamic-document.model';
import { DynamicDocumentInputAnswer } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';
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
	@Input() addSignature = false;
	@Input() currentStage!: Stage;
	@Input() hospital?: string;
	@Input() isLoading = false;
	@Output() formSubmitted = new EventEmitter<{
		answer: any;
		document_content?: string;
		signatureData?: SignatureData;
		signatureModal?: NgbModalRef;
	}>();
	dynamicDocument?: DynamicDocument;
	modalSchema: ModalWrapper = { isSubmitButtonShown: false };

	constructor(
		public activeModal: NgbActiveModal,
		private dynamicDocumentService: DynamicDocumentService,
		private toastService: ToastService,
		private translationService: TranslateService,
		private modalService: NgbModal,
		private safeHtmlPipe: SafeHtmlPipe,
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

	private replaceSignatureImageSrc({
		documentContent,
		signatureSrc,
	}: {
		documentContent: string;
		signatureSrc: string;
	}): string {
		const domParser = new DOMParser();
		const parsedDocument = domParser.parseFromString(documentContent, 'text/html');
		const images = parsedDocument.querySelectorAll('img.signature-img');

		images.forEach(img => {
			img.setAttribute('src', signatureSrc);
			img.removeAttribute('style');
		});

		return this.safeHtmlPipe.transform(parsedDocument.documentElement.innerHTML) || '';
	}

	openSignatureModal(): NgbModalRef {
		return this.modalService.open(SignatureModalComponent);
	}

	saveDocument(submit = false): void {
		const form = document.querySelector('hyr-html-preview')?.shadowRoot?.querySelector('form') as HTMLFormElement;
		const value: { [key: string]: any } = {};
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
				this.safeHtmlPipe.transform(
					`<div id='dynamic-document'>${
						(document.querySelector('hyr-html-preview')?.shadowRoot as any)?.innerHTML || ''
					}</div>`,
				),
				[value],
			);
			if (this.addSignature) {
				const signatureModal = this.openSignatureModal();
				signatureModal.componentInstance.formSubmitted.subscribe({
					next: (signatureData: SignatureData) => {
						const signatureSrc =
							signatureData.pad_signature ||
							(signatureData.signature_image
								? apiPaths.files.getFile.replace('{file_key}', signatureData.signature_image)
								: '');
						const finalDocumentContent = this.replaceSignatureImageSrc({
							documentContent: result.document_content || '',
							signatureSrc,
						});
						// I've added a reference to the signature modal so I can close it after the API call succeeds.
						// I won't use dismissAll() because it would also close the Onboarding modal in the shared Applicant component, which is not the intended behavior.
						this.formSubmitted.emit({
							...result,
							document_content: finalDocumentContent,
							signatureData,
							signatureModal,
						});
					},
					error: () => {},
				});
				return;
			}
		}
		const answer = this.checkListItem?.input_definition?.answer?.[0] as SignatureData | undefined;
		const { pad_signature = '', signature_image = '' } = answer || {};
		result.answer = [value];
		this.formSubmitted.emit({ ...result, signatureData: { pad_signature, signature_image } });
	}
}
