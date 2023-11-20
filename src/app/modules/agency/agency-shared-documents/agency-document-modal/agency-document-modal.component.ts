import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { AgencyDocument } from '@shared/models/agency.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { AgencyService } from '../../services/agency.service';

import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-agency-document-modal',
	templateUrl: './agency-document-modal.component.html',
	styleUrls: ['./agency-document-modal.component.scss'],
})
export class AgencyDocumentModalComponent implements OnInit {
	@Input() agencyId = '';
	@Input() document?: AgencyDocument;
	uploadInProgress = false;
	isSubmitButtonDisabled = false;
	formGroup: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;
	documentUpload: InputBase<string> = new FileUpload({
		key: 'file_key',
		label: '',
		value: '',
		config: {
			hideTopLabel: true,
			icon: 'ri-file-upload-line',
			mainHint: 'agency.documents.upload_document',
			showPreviewContainer: true,
		},
		validation: { required: true },
	});
	documentName: InputBase<string> = new TextBox({
		key: 'file_name',
		label: 'agency.documents.name',
		validation: { required: true },
		config: {},
	});
	documentDescription: InputBase<string> = new TextArea({
		key: 'description',
		label: 'agency.documents.description',
	});

	constructor(
		public activeModal: NgbActiveModal,
		private inputGeneratorService: InputsGeneratorService,
		private agencyService: AgencyService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.document?._id ? 'agency.documents.update_document' : 'agency.documents.upload_document',
			isCloseButtonShown: true,
			isSubmitButtonShown: true,
			submitLabel: this.document?._id ? 'others.update' : 'others.add',
		};
		const formInputs = [this.documentName, this.documentDescription];
		if (!this.document?._id) {
			formInputs.push(this.documentUpload);
		}
		this.formGroup = this.inputGeneratorService.generateFormGroup(formInputs);
		if (this.document) {
			this.fillFormValues();
		}
	}

	fillFormValues(): void {
		this.formGroup.patchValue({
			file_name: this.document?.file_name,
			description: this.document?.description,
		});
	}

	createOrUpdateDocument(): void {
		this.formGroup.markAllAsTouched();
		if (this.uploadInProgress) {
			this.toastService.show(this.translateService.instant('settings.upload_not_done'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		if (this.formGroup.valid) {
			const data = {
				file_key: (this.document?.file_key as string) || this.formGroup.value.file_key,
				file_name: this.formGroup.value.file_name,
				description: this.formGroup.value.description,
				agency: this.agencyId,
			};
			if (this.document?._id) {
				this.isSubmitButtonDisabled = true;
				this.agencyService.updateDocument(this.document?._id, data).subscribe(
					() => {
						this.isSubmitButtonDisabled = false;
						this.toastService.show(
							this.translateService.instant('agency.documents.document_updated_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						this.activeModal.close();
					},
					() => {
						this.isSubmitButtonDisabled = false;
					},
				);
			} else {
				this.isSubmitButtonDisabled = true;
				this.agencyService.createDocument(data).subscribe(
					() => {
						this.isSubmitButtonDisabled = false;
						this.toastService.show(
							this.translateService.instant('agency.documents.document_uploaded_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						this.activeModal.close();
					},
					() => {
						this.isSubmitButtonDisabled = false;
					},
				);
			}
		}
	}

	fileUpdated(): void {
		this.uploadInProgress = false;
	}

	fileRemoved(): void {
		this.uploadInProgress = false;
	}

	uploadStarted(): void {
		this.uploadInProgress = true;
	}
}
