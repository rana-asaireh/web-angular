import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from './../../../services/profile.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { HttpErrorResponse } from '@angular/common/http';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';

@Component({
	selector: 'hyr-general-information-modal',
	templateUrl: './general-information-modal.component.html',
	styleUrls: ['./general-information-modal.component.scss'],
})
export class GeneralInformationModalComponent implements OnInit {
	@Input() sectionData = [];

	public formGroup: FormGroup = new FormGroup({});

	visualInformationFields = [];
	socials: any[] = [];
	constructor(
		public modal: NgbActiveModal,
		private ref: ChangeDetectorRef,
		private profileService: ProfileService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.ref.detectChanges();
	}
	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (!this.formGroup.invalid) {
				const data = {
					...this.formGroup.value.general_information,
					...this.formGroup.value.general_information.visual_information,
					mobile_number: this.formGroup.value.general_information.mobile_number.number,
					cv: {
						file: this.formGroup.value.general_information.cv,
						default: true,
					},
				};
				console.log(data);
				this.profileService.submitGeneralInformation(data).subscribe(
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
