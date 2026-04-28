import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobOffer } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { ApplicationDetailService } from '../../../../application-detail.service';

import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JoiningDateFieldService } from '@shared/services/joining-date-field.service';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-on-site-candidate-signature',
	templateUrl: './on-site-candidate-signature.component.html',
	styleUrls: ['./on-site-candidate-signature.component.scss'],
})
export class OnSiteCandidateSignatureComponent implements OnInit {
	@Input() jobOffer?: JobOffer;
	@Input() initialSignatureRequired = false;
	@Input() stage!: Stage;
	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.on_site_candidate_signature_v2',
	};

	joiningDate?: DynamicInput;

	constructor(
		public activeModal: NgbActiveModal,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private applicationDetailService: ApplicationDetailService,
		private joiningDateInputService: JoiningDateFieldService,
	) {}

	ngOnInit(): void {
		this.initializeJoiningDate();
	}

	initializeJoiningDate(): void {
		this.joiningDate = {
			key: 'joining_date',
			label: 'talent_acquisition.joining_date',
			type: INPUT_BUILDER_TYPES.DATE,
			validations: {
				exists: true,
				min: generateDateObject(new Date()),
			},
			config: {
				markDisabled: (date: NgbDate): boolean => {
					return this.joiningDateInputService.checkDisabledDates({
						dateValue: date,
						joiningDates: this.stage.selected_joining_dates || [],
						joiningDays: this.stage.allowed_joining_days || [],
					});
				},
			},
		};
	}

	submit(): void {
		if (this.stage.joining_date_required && !this.formGroup.value.joining_date) {
			this.toastService.showToastMessage({
				message: this.translateService.instant('talent_acquisition.please_add_joining_date'),
				isWarning: true,
			});
			return;
		}
		if (
			(!this.formGroup.value.pad_signature && !this.formGroup.value.signature_image) ||
			(this.initialSignatureRequired &&
				!this.formGroup.value.initial_pad_signature &&
				!this.formGroup.value.initial_signature_image)
		) {
			this.toastService.show(this.translateService.instant('talent_acquisition.please_add_your_signature'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		if (this.stage.joining_date_required) {
			this.formGroup.value.joining_date = yearMonthDay(this.formGroup.value.joining_date);
		}
		const confirmRef = this.modalService.open(ModalComponent, { centered: true });
		confirmRef.componentInstance.header = this.translateService.instant('talent_acquisition.disclaimer');
		confirmRef.componentInstance.body = this.translateService.instant(
			'talent_acquisition.on_site_candidate_disclaimer',
		);
		confirmRef.componentInstance.confirmationType = 'submit';
		confirmRef.componentInstance.closeModalOnSubmit = false;
		confirmRef.componentInstance.formSubmitted
			.subscribe(() => {
				confirmRef.componentInstance.isLoading = true;
				this.applicationDetailService
					.onSiteCandidateSign(this.jobOffer?._id || '', this.formGroup.value)
					.subscribe(() => {
						confirmRef.componentInstance.isLoading = true;
						this.toastService.show(
							this.translateService.instant('talent_acquisition.offer_signed_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						this.activeModal.close();
						confirmRef.close();
					});
			})
			.catch(() => {});
	}
}
