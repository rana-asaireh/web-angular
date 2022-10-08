import { ProfileCertificate } from '@shared/models/profile.model';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { ProfileService } from '../../../services/profile.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-certificates-modal',
	templateUrl: './certificates-modal.component.html',
	styleUrls: ['./certificates-modal.component.scss'],
})
export class CertificatesModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData: { value: ProfileCertificate[] } | undefined;
	@Input() submitCertificates = true;
	@Input() extendedFields: DynamicInput[] = [];
	loading = false;
	modalSchema: ModalWrapper = {
		title: 'job_seeker.certificates',
		submitLabel: 'others.update',
		type: 'submit',
		submitDisabled: false,
	};

	constructor(
		private profileService: ProfileService,
		private toastService: ToastService,
		public modal: NgbActiveModal,
	) {}

	ngOnInit(): void {}

	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (this.formGroup.valid) {
				this.loading = true;
				this.formGroup.value.certificates = this.formGroup.value.certificates.map(
					(item: ProfileCertificate) => {
						Object.keys(item).forEach((key: string) => {
							if (item?.[key]?.year) {
								item[key].year = yearMonthDay(item[key].year);
							}
						});
						return {
							...item,
							start_date: yearMonthDay(item.start_date),
							end_date: yearMonthDay(item.end_date),
						};
					},
				);
				if (this.submitCertificates) {
					this.profileService.submitCertificates(this.formGroup.value).subscribe(
						() => {
							this.toastService.show('job_seeker.certificates_update_success', {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.modal.close(true);
						},
						() => {
							this.loading = false;
						},
					);
				} else {
					this.modal.close(this.formGroup.value.certificates);
				}
			}
		}
	}
}
