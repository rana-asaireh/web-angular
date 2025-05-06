import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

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
		scrollable: false,
	};
	isSkillsValidationDisabled = false;
	modalSubTitle = '';

	constructor(
		public modal: NgbActiveModal,
		private profileService: ProfileService,
		private toastService: ToastService,
		public websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.updateModalSubTitle();
	}

	updateModalSubTitle(): void {
		this.modalSubTitle = this.isSkillsValidationDisabled
			? 'job_seeker.add_up_to_5_skills'
			: 'job_seeker.add_3_to_5_skills';
	}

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

	getWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isSkillsValidationDisabled = websiteSettings?.disable_skills_validation;
	}
}
