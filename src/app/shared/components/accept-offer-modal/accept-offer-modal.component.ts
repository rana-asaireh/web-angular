import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { DynamicInput, SelectedDate } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { isNotNullable } from '@shared/utilities/object';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { RecaptchaService } from 'src/app/modules/auth/recaptcha.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JoiningDateFieldService } from '@shared/services/joining-date-field.service';

@Component({
	selector: 'hyr-accept-offer-modal',
	templateUrl: './accept-offer-modal.component.html',
	styleUrls: ['./accept-offer-modal.component.scss'],
})
export class AcceptOfferModalComponent implements OnInit, OnDestroy {
	@Input() config = {
		labels: {
			modalTitle: '',
			textAreaLabel: '',
			confirmButtonLabel: '',
			cancelButtonLabel: '',
		},
		validation: {},
	};
	@Input() isJoiningDateRequired = false;
	@Input() isSignatureRequired = false;
	@Input() isInitialSignatureRequired = false;
	@Input() isApproveReasonRequired = false;
	@Input() allowedJoiningDates: number[] = []; // Array of allowed days [1, 2, 3, ...]
	@Input() selectedJoiningDates: SelectedDate[] = []; // Array of allowed date objects { day, month, year }[]
	@Input() publicActionId!: string;
	@Input() stageName!: string;
	isUserLoggedIn = false;
	formGroup: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;

	constructor(
		public activeModal: NgbActiveModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentuserService: CurrentUserService,
		private recaptchaService: RecaptchaService,
		private joiningDateInputService: JoiningDateFieldService,
	) {}

	reason: DynamicInput = {
		key: 'reason',
		placeholder: 'talent_acquisition.approve_comment',
		label: 'talent_acquisition.approve_comment',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		options: [],
		validations: {
			min: 1,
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
				return this.joiningDateInputService.checkDisabledDates({
					dateValue: date,
					joiningDates: this.selectedJoiningDates,
					joiningDays: this.allowedJoiningDates,
				});
			},
		},
	};
	signatureImage!: DynamicInput;
	initialSignatureImage!: DynamicInput;

	ngOnInit(): void {
		this.isUserLoggedIn = this.currentuserService.isCurrentUserLoggedIn();
		if (!this.isUserLoggedIn) {
			this.recaptchaService.loadScript();
		}
		this.modalSchema = {
			title:
				this.translateService.instant('talent_acquisition.stage_name_approve_offer', {
					stageName: this.stageName,
				}) || this.config.labels.modalTitle,
			submitLabel: this.config.labels.confirmButtonLabel,
			isCloseButtonShown: true,
			scrollable: false,
		};
		this.checkIfReasonRequired();
	}

	checkIfReasonRequired(): void {
		if (this.joiningDate?.validations) {
			this.joiningDate.validations = { ...this.joiningDate.validations, exists: this.isJoiningDateRequired };
		}
		if (this.reason?.validations) {
			this.reason.validations.exists = this.isApproveReasonRequired;
			this.reason.validations.min = this.isApproveReasonRequired ? 10 : 1;
		}
	}

	submit(): void {
		this.formGroup.markAllAsTouched();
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
					(this.formGroup.value.initial_signature_image || this.formGroup.value.initial_pad_signature))) &&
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
			});
		} else if (
			this.isSignatureRequired &&
			!(this.formGroup.value.pad_signature || this.formGroup.value.signature_image)
		) {
			this.toastService.show(this.translateService.instant('talent_acquisition.please_add_your_signature'), {
				classname: 'bg-danger text-light',
			});
		} else if (
			this.isInitialSignatureRequired &&
			!(this.formGroup.value.initial_pad_signature || this.formGroup.value.initial_signature_image)
		) {
			this.toastService.show(this.translateService.instant('talent_acquisition.please_add_your_signature'), {
				classname: 'bg-danger text-light',
			});
		}
	}
	ngOnDestroy(): void {
		if (!this.isUserLoggedIn) {
			this.recaptchaService.removeRecaptchaScript();
		}
	}
}
