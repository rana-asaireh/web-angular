import { Component, Input, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { IMAGE_EXTENSIONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { isNotNullable } from '@shared/utilities/object';

@Component({
	selector: 'hyr-accept-offer-modal',
	templateUrl: './accept-offer-modal.component.html',
	styleUrls: ['./accept-offer-modal.component.scss'],
})
export class AcceptOfferModalComponent implements OnInit {
	@Input() isJoiningDateRequired = false;
	@Input() isSignatureRequired = false;
	@Input() isInitialSignatureRequired = false;
	@Input() isApproveReasonRequired = false;
	@Input() allowedJoiningDates?: number[];
	@Input() publicActionId!: string;
	formGroup: FormGroup = new FormGroup({});
	constructor(
		public activeModal: NgbActiveModal,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}
	reason: DynamicInput = {
		key: 'reason',
		placeholder: 'talent_acquisition.approve_comment',
		label: 'talent_acquisition.approve_comment',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		options: [],
		validations: {
			min: 10,
		},
	};
	joiningDate: DynamicInput = {
		key: 'joining_date',
		label: 'talent_acquisition.joining_date',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			min: generateDateObject(new Date()),
		},
		config: {
			markDisabled: (date: NgbDate): boolean => {
				if (!this.allowedJoiningDates?.length) {
					return false;
				}
				return !this.allowedJoiningDates.includes(date.day);
			},
		},
	};
	signatureImage!: DynamicInput;
	initialSignatureImage!: DynamicInput;

	ngOnInit(): void {
		this.initForm();
		this.checkIfReasonRequired();
	}

	initForm(): void {
		this.signatureImage = {
			key: 'signature_image',
			placeholder: 'talent_acquisition.signature_image',
			label: 'talent_acquisition.signature_image',
			config: {
				hideTopLabel: true,
				accept: 'image/*',
				extensions: IMAGE_EXTENSIONS,
				showPreviewContainer: true,
				publicActionId: this.publicActionId,
			},
			type: INPUT_BUILDER_TYPES.UPLOAD,
		};
		this.initialSignatureImage = {
			key: 'initial_signature_image',
			placeholder: 'talent_acquisition.initial_signature_image',
			label: 'talent_acquisition.initial_signature_image',
			config: {
				hideTopLabel: true,
				accept: 'image/*',
				extensions: IMAGE_EXTENSIONS,
				showPreviewContainer: true,
				publicActionId: this.publicActionId,
			},
			type: INPUT_BUILDER_TYPES.UPLOAD,
		};
	}

	checkIfReasonRequired(): void {
		if (this.reason?.validations) {
			this.reason.validations.exists = this.isApproveReasonRequired;
		}
	}

	submit(): void {
		if (this.isJoiningDateRequired) {
			this.formGroup.value.joining_date = yearMonthDay(this.formGroup.value.joining_date);
		}
		if (this.formGroup.value.signature_image) {
			this.formGroup.value.pad_signature = '';
		}
		if (
			(!this.isSignatureRequired ||
				(this.isSignatureRequired &&
					(this.formGroup.value.pad_signature || this.formGroup.value.signature_image) &&
					((this.isJoiningDateRequired && this.formGroup.value.joining_date) ||
						!this.isJoiningDateRequired))) &&
			(!this.isInitialSignatureRequired ||
				(this.isInitialSignatureRequired &&
					(this.formGroup.value.initial_candidate_signature ||
						this.formGroup.value.initial_pad_signature))) &&
			this.formGroup.valid
		) {
			if (!isNotNullable(this.formGroup.value?.reason) && this.isApproveReasonRequired) {
				this.toastService.show(this.translateService.instant('job_seeker.reason_is_required'), {
					classname: 'bg-danger text-light',
				});
			} else {
				this.activeModal.close(this.formGroup.value);
			}
		} else if (this.isJoiningDateRequired && !this.formGroup.value.joining_date) {
			this.toastService.show(this.translateService.instant('talent_acquisition.please_add_joining_date'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		} else if (
			this.isSignatureRequired &&
			!(this.formGroup.value.pad_signature || this.formGroup.value.signature_image)
		) {
			this.toastService.show(this.translateService.instant('talent_acquisition.please_add_your_signature'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		} else if (
			this.isInitialSignatureRequired &&
			!(this.formGroup.value.initial_pad_signature || this.formGroup.value.initial_signature_image)
		) {
			this.toastService.show(this.translateService.instant('talent_acquisition.please_add_your_signature'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		}
	}
}
