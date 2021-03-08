import { TranslateService } from '@ngx-translate/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '../../../services/profile.service';

@Component({
	selector: 'hyr-professional-information-modal',
	templateUrl: './professional-information-modal.component.html',
	styleUrls: ['./professional-information-modal.component.scss'],
})
export class ProfessionalInformationModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData = [];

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
