import { Component, OnInit } from '@angular/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { JobSeekerSettingsService } from '../../job-seeker/settings/job-seeker-settings.service';
import { FormGroup } from '@angular/forms';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { UsersService } from '../../admin/users/services/users.service';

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
			hideTopLabel: true,
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			mainHint: '',
			disableDeleteButton: false,
			showPreviewContainer: true,
		},
	});

	ngOnInit(): void {
		this.formGroup.addControl('uploadedFile', this.inputsGeneratorService.generateFormControl(this.uploadInput));
	}

	onFileUpdated(fileKey: string): void {
		this.usersService.updateProfilePicture(fileKey).subscribe(() => {
			this.currentUserService.setProfilePicture(fileKey);
			// TODO: add new current-user-service method to update user profile, check logo implementation
			this.toastService.show(
				this.translateService.instant('settings.admin.users.profile_picture_updated_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
		});
	}
}
