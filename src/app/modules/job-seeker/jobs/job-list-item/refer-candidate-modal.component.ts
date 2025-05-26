import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AiCvParsingService } from '@v2/ai-cv-parsing/ai-cv-parsing-service.service';
import { ReferCandidateFieldService } from '@shared/services/refer-candidate-field.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ReferCandidateFormValue } from '@shared/models/job-post.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-refer-candidate-modal',
	templateUrl: './refer-candidate-modal.component.html',
})
export class ReferCandidateModalComponent implements OnInit {
	@Input() initialData: ReferCandidateFormValue | null = null;
	@Input() websiteSettings?: WebsiteSettings;
	@Input() customizedRequiredFieldsValidations: { [key: string]: boolean } = {};

	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {};
	fields: DynamicInput[] = [];
	cvInput?: DynamicInput;
	summaryField?: DynamicInput;
	applyCvCustomizationValidation = false;
	filesUploaded = { cvUploaded: false };
	isLoading = false;

	constructor(
		public activeModal: NgbActiveModal,
		private aiCvParsingService: AiCvParsingService,
		private referCandidateFieldService: ReferCandidateFieldService,
		public websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.applyCvCustomizationValidation = !this.websiteSettings?.apply_new_agency_work_flow;
		this.fields = this.referCandidateFieldService.getReferCandidateFields();
		this.summaryField = this.fields.find(f => f.key === 'summary');
		this.initializeCvInput();
		this.initializeModalSchema();
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: 'job_seeker.cvs',
			type: 'submit',
			submitLabel: 'job_seeker.upload_now',
			closeLabel: 'others.cancel',
			withPadding: true,
			scrollable: true,
			isSubmitButtonShown: true,
			isCloseButtonShown: true,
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
			this.isLoading = true;
			this.referCandidateFieldService
				.saveCandidateReferral({
					data: this.formGroup.value,
					jobPostId: this?.initialData?.job_post ?? '',
				})
				.subscribe({
					next: response => {
						this.toastService.showToastMessage({
							message: this.translateService.instant('job_seeker.candidate_referred_successfully'),
						});

						this.activeModal.close(response);
					},
					error: () => {
						this.isLoading = false;
						this.toastService.showToastMessage({
							message: this.translateService.instant('job_seeker.error_referring_candidate'),
							isWarning: true,
						});
					},
				});
		}
	}
}
