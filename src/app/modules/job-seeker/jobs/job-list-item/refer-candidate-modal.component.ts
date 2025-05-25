import { Component, OnInit, Input, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AiCvParsingService } from '@v2/ai-cv-parsing/ai-cv-parsing-service.service';
import { ReferCandidateFieldService } from '@shared/services/refer-candidate-field.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ReferCandidateFormValue } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-refer-candidate-modal',
	templateUrl: './refer-candidate-modal.component.html',
})
export class ReferCandidateModalComponent implements OnInit, AfterViewInit {
	@Input() initialData: ReferCandidateFormValue | null = null;
	@Input() candidateId: string | null = null;
	@Input() websiteSettings?: WebsiteSettings;
	@Input() customizedRequiredFieldsValidations: { [key: string]: boolean } = {};

	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {};
	fields: DynamicInput[] = [];
	cvInput?: DynamicInput;
	summaryField?: DynamicInput;
	applyCvCustomizationValidation = false;
	filesUploaded = { cvUploaded: false };

	constructor(
		public activeModal: NgbActiveModal,
		private aiCvParsingService: AiCvParsingService,
		private referCandidateFieldService: ReferCandidateFieldService,
		public websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.applyCvCustomizationValidation = !(this.websiteSettings?.apply_new_agency_work_flow && !this.candidateId);
		this.fields = this.referCandidateFieldService.getReferCandidateFields();
		this.summaryField = this.fields.find(f => f.key === 'summary');
		this.initializeCvInput();
		this.initializeModalSchema();
	}

	ngAfterViewInit(): void {
		if (this.initialData) {
			setTimeout(() => {
				this.formGroup.patchValue(this.initialData as ReferCandidateFormValue);
			});
		}
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: 'job_seeker.cvs',
			type: 'submit',
			submitLabel: 'job_seeker.upload_now',
			closeLabel: 'others.cancel',
			withPadding: true,
			scrollable: true,
		};
	}

	initializeCvInput(): void {
		const modalRefStub = { componentInstance: {} } as any;
		this.aiCvParsingService.generateUploadCvModalInputSchema({ modalReference: modalRefStub });
		this.cvInput = modalRefStub.componentInstance.inputs[0];
	}

	fileUploaded(): void {
		this.filesUploaded.cvUploaded = true;
	}

	fileRemoved(): void {
		this.filesUploaded.cvUploaded = true;
	}

	fileStartedUploading(): void {
		this.filesUploaded.cvUploaded = false;
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.referCandidateFieldService
				.saveCandidateReferral(this.formGroup.value as ReferCandidateFormValue, this.candidateId || undefined)
				.subscribe({
					next: response => {
						this.activeModal.close(response);
					},
				});
		}
	}
}
