import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '../../../services/profile.service';

@Component({
	selector: 'hyr-education-modal',
	templateUrl: './education-modal.component.html',
	styleUrls: ['./education-modal.component.scss'],
})
export class EducationModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData = [];
	@Input() fields = [];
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
				this.profileService.submitEducation(this.formGroup.value).subscribe(
					() => {
						this.toastService.show('job_seeker.education_update_success', {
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
