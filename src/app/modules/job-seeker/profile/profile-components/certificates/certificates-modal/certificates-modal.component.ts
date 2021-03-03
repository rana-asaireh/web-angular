import { ProfileCertificate } from './../../../../../../shared/models/profile.model';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { YearMonthDay } from '@shared/utilities/dates';
import { ProfileService } from '../../../services/profile.service';

@Component({
	selector: 'hyr-certificates-modal',
	templateUrl: './certificates-modal.component.html',
	styleUrls: ['./certificates-modal.component.scss'],
})
export class CertificatesModalComponent implements OnInit {
	formGroup = new FormGroup({});

	@Input() sectionData: { value: ProfileCertificate[] } | undefined;

	constructor(
		private profileService: ProfileService,
		private toastService: ToastService,
		public modal: NgbActiveModal,
	) {}

	ngOnInit(): void {}

	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (!this.formGroup.invalid) {
				console.log(this.formGroup.value);
				this.formGroup.value.certificates = this.formGroup.value.certificates.map(
					(item: ProfileCertificate) => {
						return {
							...item,
							start_date: YearMonthDay(item.start_date),
							end_date: YearMonthDay(item.end_date),
						};
						console.log(item);
					},
				);
				this.profileService.submitCertificates(this.formGroup.value).subscribe(
					() => {
						this.toastService.show('job_seeker.certificates_update_success', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.modal.close(true);
					},
					(error: HttpErrorResponse) => {
						this.toastService.show(error.message, {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					},
				);
			}
		}
	}
}
