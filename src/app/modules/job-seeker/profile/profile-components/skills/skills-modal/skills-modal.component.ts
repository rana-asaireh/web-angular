import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from './../../../services/profile.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { Component, Input, OnInit } from '@angular/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';

@Component({
	selector: 'hyr-skills-modal',
	templateUrl: './skills-modal.component.html',
	styleUrls: ['./skills-modal.component.scss'],
})
export class SkillsModalComponent implements OnInit {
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
				this.profileService.submitSkills(this.formGroup.value).subscribe(
					() => {
						this.toastService.show('job_seeker.skills_update_success', {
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
