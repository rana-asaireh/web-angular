import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ProfileService } from '../../../services/profile.service';
import { HighestEducation } from '@shared/models/profile.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-education-modal',
	templateUrl: './education-modal.component.html',
	styleUrls: ['./education-modal.component.scss'],
})
export class EducationModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData = [];
	@Input() extendedFields: DynamicInput[] = [];
	@Input() fields = [];
	@Input() selectedHighestEducation: HighestEducation = {
		__v: 0,
		_id: '',
		job_post: '',
		job_post_enabled: false,
		job_seeker: '',
		job_seeker_enabled: false,
		order: 1,
		id: 1,
		key: '',
	};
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
			if (this.formGroup.invalid) {
				return;
			}
			this.loading = true;
			this.formGroup.value.education_information.forEach((item: any) => {
				item.currently_studying = !!item.currently_studying;
				if (item?.university_or_school?.length) {
					item.university_or_school =
						item.university_or_school[0]?.id ||
						item.university_or_school[0]?.name ||
						item.university_or_school[0];
				} else {
					item.university_or_school = null;
					item.field_of_study = null;
				}
				Object.keys(item).forEach((key: string) => {
					if (item?.[key]?.year) {
						item[key].year = yearMonthDay(item[key].year);
					}
				});
			});
			this.profileService.submitEducation(this.formGroup.value).subscribe(
				() => {
					this.toastService.show('job_seeker.education_update_success', {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.modal.close(true);
				},
				() => {
					this.loading = false;
				},
			);
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
}
