import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { yearMonthDay } from '@shared/utilities/dates';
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
			if (this.formGroup.valid) {
				// remove nullable object properties
				const objectWithoutEmptyData = {};
				Object.keys(this.formGroup.value.personal_information)
					.filter((key: string) => {
						return this.formGroup.value.personal_information[key];
					})
					.forEach((itemKey: string) => {
						objectWithoutEmptyData[itemKey] = this.formGroup.value.personal_information[itemKey];
					});

				const data = {
					...objectWithoutEmptyData,
					date_of_birth: yearMonthDay(this.formGroup.value.personal_information.date_of_birth),
				};
				this.profileService.submitPersonalInformation(data).subscribe(() => {
					this.toastService.show('job_seeker.personal_information_update_success', {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.modal.close(true);
				});
			}
		}
	}
}
