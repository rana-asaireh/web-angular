import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ReferCandidateFieldService } from '@shared/services/refer-candidate-field.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES, PDF_EXTENSIONS, DOC_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-refer-candidate-modal',
	templateUrl: './refer-candidate-modal.component.html',
})
export class ReferCandidateModalComponent implements OnInit {
	@Input() jobPostId: string | null = null;
	@Input() websiteSettings?: WebsiteSettings;
	@Input() customizedRequiredFieldsValidations: { [key: string]: boolean } = {};

	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {};
	cvInput?: DynamicInput;
	applyCvCustomizationValidation = false;
	isLoading = false;

	constructor(
		public activeModal: NgbActiveModal,
		public referCandidateFieldService: ReferCandidateFieldService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.applyCvCustomizationValidation = !this.websiteSettings?.apply_new_agency_work_flow;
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
		this.cvInput = {
			type: INPUT_BUILDER_TYPES.UPLOAD,
			key: 'cv',
			label: 'job_seeker.cv_new',
			config: {
				hideTopLabel: true,
				icon: 'ri-file-pdf-line',
				accept: '.pdf,.doc,.docx',
				extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
			},
			validations: { exists: false },
		};
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}

		this.isLoading = true;
		this.referCandidateFieldService
			.addCandidateReferral({
				payload: {
					...this.formGroup.value,
					jobPostId: this.jobPostId ?? '',
				},
			})
			.subscribe({
				next: () => {
					this.toastService.showToastMessage({
						message: this.translateService.instant('job_seeker.candidate_referred_successfully'),
					});
					this.activeModal.close();
				},
				error: () => {
					this.isLoading = false;
				},
			});
	}
}
