import { FormGroup } from '@angular/forms';
import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '../../../services/profile.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { yearMonthDay } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-work-experience-modal',
	templateUrl: './work-experience-modal.component.html',
	styleUrls: ['./work-experience-modal.component.scss'],
})
export class WorkExperienceModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData: any = [];
	@Input() fields = [];
	@Input() extendedFields: DynamicInput[] = [];
	websiteSettings!: WebsiteSettings;
	loading = false;

	constructor(
		public modal: NgbActiveModal,
		private profileService: ProfileService,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
	}

	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (this.formGroup.valid) {
				this.loading = true;
				this.formGroup.value.work_experiences.forEach((workExperience: any) => {
					workExperience.currently_working = !!workExperience.currently_working;
					workExperience.default = !!workExperience.default;
					Object.keys(workExperience).forEach((key: string) => {
						if (workExperience?.[key]?.year) {
							workExperience[key] = yearMonthDay(workExperience[key]);
						}
					});
				});
				this.profileService.submitWorkExperiences(this.formGroup.value).subscribe(
					() => {
						this.toastService.show('job_seeker.education_update_success', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.modal.close(true);
						// setTimeout(() => {
						// 	window.location.reload();
						// }, 1000);
					},
					() => {
						this.loading = false;
					},
				);
			}
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			this.websiteSettings = settings;
		});
	}
}
