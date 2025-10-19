import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobOffer } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { ApplicationDetailService } from '../../../../application-detail.service';

import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-on-site-candidate-signature',
	templateUrl: './on-site-candidate-signature.component.html',
	styleUrls: ['./on-site-candidate-signature.component.scss'],
})
export class OnSiteCandidateSignatureComponent {
	@Input() jobOffer?: JobOffer;
	@Input() initialSignatureRequired = false;
	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.on_site_candidate_signature_v2',
	};

	constructor(
		public activeModal: NgbActiveModal,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private applicationDetailService: ApplicationDetailService,
	) {}

	submit(): void {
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
