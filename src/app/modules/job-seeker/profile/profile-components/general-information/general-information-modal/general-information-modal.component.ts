import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '../../../services/profile.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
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

	generateSkypeLink(skypeId: string): string {
		if (skypeId.startsWith('join.skype.com/invite/')) {
			return skypeId;
		}
		return `join.skype.com/invite/${skypeId}`;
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
					skype_id: this.formGroup.value.general_information.skype_id
						? this.generateSkypeLink(this.formGroup.value.general_information.skype_id)
						: '',
					cv: {
						file: this.formGroup.value.general_information.cv,
						default: true,
					},
				};
				this.profileService.submitGeneralInformation(data).subscribe(
					updatedData => {
						const userData = this.currentUserService.getUserData();
						this.localStorageService.setLocalStorageItem(
							'user',
							JSON.stringify({
								token: userData.token,
								user: {
									...userData.user,
									full_name: updatedData.full_name,
									first_name: updatedData.first_name,
									middle_name: updatedData.middle_name,
									last_name: updatedData.last_name,
									profile_picture: updatedData.profile_picture,
								},
							}),
						);
						this.currentUserService.setProfilePicture(updatedData.profile_picture);
						this.toastService.show('job_seeker.general_information_update_success', {
							classname: 'bg-success text-light',
						});
						this.modal.close(true);
					},
					() => (this.loading = false),
				);
			}
		}
	}
}
