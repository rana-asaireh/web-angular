import { TranslateService } from '@ngx-translate/core';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '../../../services/profile.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-professional-information-modal',
	templateUrl: './professional-information-modal.component.html',
	styleUrls: ['./professional-information-modal.component.scss'],
})
export class ProfessionalInformationModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData = [];
	loading = false;

	constructor(
		public modal: NgbActiveModal,
		private profileService: ProfileService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}
	ngOnInit(): void {}

	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (this.formGroup.valid) {
				// if the jobseeker didn't insert preferred_currency, then its value would be null instead of empty string ( "" )
				const currency = this.formGroup.value.professional_experience.preferred_currency;
				if (currency === '') {
					this.formGroup.value.professional_experience.preferred_currency = null;
				}

				this.loading = true;
				this.profileService
					.submitProfessionalInformation(this.formGroup.value.professional_experience)
					.subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant('job_seeker.professional_information_update_success'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
							this.modal.close(true);
						},
						() => (this.loading = false),
					);
			}
		}
	}
}
