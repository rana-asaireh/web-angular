import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Profile } from '@shared/models/profile.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { objectWithoutNullableData } from '@shared/utilities/object';
import { ProfileService } from '../../../services/profile.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';

@Component({
	selector: 'hyr-personal-information-modal',
	templateUrl: './personal-information-modal.component.html',
	styleUrls: ['./personal-information-modal.component.scss'],
})
export class PersonalInformationModalComponent implements OnInit {
	@Input() sectionData = [];
	@Input() profile!: Profile;
	formGroup = new FormGroup({});
	websiteSettings!: WebsiteSettings;
	loading = false;

	constructor(
		public modal: NgbActiveModal,
		private profileService: ProfileService,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
		private ref: ChangeDetectorRef,
		public currentUserService: CurrentUserService,
		public localStorageService: LocalStorageService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
	}

	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (this.formGroup.valid) {
				this.loading = true;
				const data = {
					...objectWithoutNullableData(this.formGroup.value.personal_information),
					date_of_birth: yearMonthDay(this.formGroup.value.personal_information.date_of_birth),
					...(this.websiteSettings?.internal_database && {
						joining_date: yearMonthDay(this.formGroup.value.personal_information.joining_date),
					}),
					// to prevent info change when internal database is not enabled
					...(!this.websiteSettings?.internal_database && this.getOldInternalDatabaseFields()),
				};
				this.profileService.submitPersonalInformation(data).subscribe(
					updatedData => {
						const userData = this.currentUserService.getUserData();
						this.localStorageService.setLocalStorageItem(
							'user',
							JSON.stringify({
								token: userData.token,
								user: {
									...userData.user,
									full_name: updatedData.full_name,
									middle_name: updatedData.middle_name,
								},
							}),
						);
						this.toastService.show('job_seeker.personal_information_update_success', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.ref.detectChanges();
						this.modal.close(true);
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

	getOldInternalDatabaseFields(): any {
		return {
			employee_email: this.profile.internal_database_fields?.additional_info?.employee_email,
			middle_name: this.profile.middle_name,
			second_nationality: this.profile.second_nationality?._id,
			home_number: this.profile.home_number,
			national_security_id: this.profile.internal_database_fields?.additional_info?.national_security_id,
			joining_date: yearMonthDay(this.profile.joining_date),
		};
	}
}
