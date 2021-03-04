import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { YearMonthDay } from '@shared/utilities/dates';
import { ProfileService } from '../../../services/profile.service';

@Component({
	selector: 'hyr-personal-information-modal',
	templateUrl: './personal-information-modal.component.html',
	styleUrls: ['./personal-information-modal.component.scss'],
})
export class PersonalInformationModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData = [];

	constructor(
		public modal: NgbActiveModal,
		private profileService: ProfileService,
		private toastService: ToastService,
	) {}
	ngOnInit(): void {}

	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (!this.formGroup.invalid) {
				console.log(this.formGroup.value);
				const data = {
					...this.formGroup.value.personal_information,
					date_of_birth: YearMonthDay(this.formGroup.value.personal_information.date_of_birth),
				};
				console.log(data);

				this.profileService.submitPersonalInformation(data).subscribe(
					() => {
						this.toastService.show('job_seeker.personal_information_update_success', {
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
