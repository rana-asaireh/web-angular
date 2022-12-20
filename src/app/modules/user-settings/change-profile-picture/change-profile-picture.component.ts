import { Component, OnInit } from '@angular/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { FormGroup } from '@angular/forms';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { UsersService } from '../../admin/users/services/users.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { IMAGE_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-change-profile-picture',
	templateUrl: './change-profile-picture.component.html',
	styleUrls: ['./change-profile-picture.component.scss'],
})
export class ChangeProfilePictureComponent implements OnInit {
	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		public currentUserService: CurrentUserService,
		private usersService: UsersService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}
	formGroup: FormGroup = new FormGroup({});
	uploadInput: FileUpload = new FileUpload({
		key: 'uploadedFile',
		label: '',
		config: {
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			hideTopLabel: true,
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			mainHint: 'user_settings.change_profile_picture',
			disableDeleteButton: false,
			showPreviewContainer: true,
		},
	});
	ngOnInit(): void {
		this.formGroup.addControl('uploadedFile', this.inputsGeneratorService.generateFormControl(this.uploadInput));
		const userData = this.currentUserService.getUserData();
		this.uploadInput.value = userData?.user?.profile_picture || '';
	}

	onFileUpdated(data: any): void {
		if (data === '') {
			this.usersService.updateProfilePicture('').subscribe(() => {
				this.currentUserService.setProfilePicture('');
				this.toastService.show(
					this.translateService.instant('settings.admin.users.profile_picture_updated_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
				this.formGroup.reset({});
			});
		} else {
			const fileKey = data.uploadResponse?.file_key;
			if (fileKey) {
				this.usersService.updateProfilePicture(fileKey).subscribe(() => {
					this.currentUserService.setProfilePicture(fileKey);
					this.toastService.show(
						this.translateService.instant('settings.admin.users.profile_picture_updated_successfully'),
						{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
					);
					this.formGroup.reset({});
				});
			}
		}
	}
}
