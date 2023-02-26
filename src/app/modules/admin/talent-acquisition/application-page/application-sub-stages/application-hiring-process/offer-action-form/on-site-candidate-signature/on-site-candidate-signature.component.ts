import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobOffer } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-on-site-candidate-signature',
	templateUrl: './on-site-candidate-signature.component.html',
	styleUrls: ['./on-site-candidate-signature.component.scss'],
})
export class OnSiteCandidateSignatureComponent {
	@Input() jobOffer?: JobOffer;
	@Input() initialSignatureRequired = false;
	formGroup: FormGroup = new FormGroup({});

	constructor(
		public activeModal: NgbActiveModal,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private applicationDetailService: ApplicationDetailService,
	) {}

	signatureImage: DynamicInput = {
		key: 'signature_image',
		placeholder: 'talent_acquisition.signature_image',
		label: 'talent_acquisition.signature_image',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			showPreviewContainer: true,
		},
		type: INPUT_BUILDER_TYPES.UPLOAD,
	};
	initialSignatureImage: DynamicInput = {
		key: 'initial_signature_image',
		placeholder: 'talent_acquisition.signature_image',
		label: 'talent_acquisition.signature_image',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			showPreviewContainer: true,
		},
		type: INPUT_BUILDER_TYPES.UPLOAD,
	};

	submit(): void {
		if (
			(!this.formGroup.value.pad_signature && !this.formGroup.value.signature_image) ||
			(this.initialSignatureRequired &&
				!this.formGroup.value.initial_pad_signature &&
				!this.formGroup.value.initial_signature_image)
		) {
			this.toastService.show(this.translateService.instant('talent_acquisition.please_add_your_signature'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			return;
		}
		const confirmRef = this.modalService.open(ModalComponent);
		confirmRef.componentInstance.header = this.translateService.instant('talent_acquisition.disclaimer');
		confirmRef.componentInstance.body = this.translateService.instant(
			'talent_acquisition.on_site_candidate_disclaimer',
		);
		confirmRef.result
			.then(() => {
				this.applicationDetailService
					.onSiteCandidateSign(this.jobOffer?._id || '', this.formGroup.value)
					.subscribe(() => {
						this.toastService.show(
							this.translateService.instant('talent_acquisition.offer_signed_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.activeModal.close();
					});
			})
			.catch(() => {});
	}
}
