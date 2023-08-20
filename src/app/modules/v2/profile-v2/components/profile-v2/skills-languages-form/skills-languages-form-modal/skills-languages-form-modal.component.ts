import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-skills-languages-form-modal',
	templateUrl: './skills-languages-form-modal.component.html',
	styleUrls: ['./skills-languages-form-modal.component.scss'],
})
export class SkillsLanguagesFormModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData = [];
	isLoading = false;
	modalSchema: ModalWrapper = {
		title: 'job_seeker.skills',
		closeLabel: 'others.cancel',
	};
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
				this.isLoading = true;
				this.profileService.submitSkills(this.formGroup.value).subscribe(
					() => {
						this.toastService.show('job_seeker.skills_update_success', {
							classname: 'bg-success text-light',
						});
						this.modal.close(true);
					},
					() => (this.isLoading = false),
				);
			}
		}
	}
}
