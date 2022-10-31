import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '../../../services/profile.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { UserData } from '@shared/models/user.model';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';

@Component({
	selector: 'hyr-general-information-modal',
	templateUrl: './general-information-modal.component.html',
	styleUrls: ['./general-information-modal.component.scss'],
})
export class GeneralInformationModalComponent implements OnInit {
	@Input() sectionData = [];
	loading = false;
	public formGroup: FormGroup = new FormGroup({});
	visualInformationFields = [];
	socials: any[] = [];
	updatedUserData: any;
	constructor(
		public modal: NgbActiveModal,
		private ref: ChangeDetectorRef,
		private profileService: ProfileService,
		private toastService: ToastService,
		public currentUserService: CurrentUserService,
		public localStorageService: LocalStorageService,
	) {}

	ngOnInit(): void {
		this.ref.detectChanges();
	}
	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (this.formGroup.valid) {
				this.loading = true;
				const data = {
					...this.formGroup.value.general_information,
					...this.formGroup.value.general_information.visual_information,
					mobile_number: this.formGroup.value.general_information.mobile_number,
					cv: {
						file: this.formGroup.value.general_information.cv,
						default: true,
					},
				};
				this.profileService.submitGeneralInformation(data).subscribe(
					updatedData => {
						this.updatedUserData = updatedData as UserData;
						const userData = this.currentUserService.getUserData();
						userData.user.full_name = this.updatedUserData.full_name;
						userData.user.first_name = this.updatedUserData.first_name;
						userData.user.middle_name = this.updatedUserData.middle_name;
						userData.user.last_name = this.updatedUserData.last_name;
						this.localStorageService.setLocalStorageItem(
							'user',
							JSON.stringify({
								token: userData.token,
								user: {
									...userData.user,
									full_name: userData.user.full_name,
									first_name: userData.user.first_name,
									middle_name: userData.user.middle_name,
									last_name: userData.user.last_name,
								},
							}),
						);
						this.toastService.show('job_seeker.personal_information_update_success', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.modal.close(true);
					},
					() => (this.loading = false),
				);
			}
		}
	}
}
