import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ProfileService } from '@modules/v2/profile-v2/services/profile.service';
import { TranslateService } from '@ngx-translate/core';
import { DOC_EXTENSIONS, INPUT_BUILDER_TYPES, PDF_EXTENSIONS } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Profile } from '@shared/models/profile.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-cv-confirmation-modal',
	templateUrl: './cv-confirmation-modal.component.html',
	styleUrls: ['./cv-confirmation-modal.component.scss'],
})
export class CvConfirmationModalComponent implements OnInit {
	@Input() profile!: Profile;
	modalSchema: ModalWrapper = {};
	formGroup = new FormGroup({});
	isUploading = false;
	cvUploadInput: DynamicInput = {
		key: 'cv',
		label: 'job_seeker.update_cv',
		config: {
			hideTopLabel: true,
			fileUploadBtnIcon: 'ri-file-upload-line',
			fileUploadType: 'as-button',
			fileUploadBtnSize: 'btn-lg',
			block: true,
			accept: '.pdf,.doc,.docx',
			extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
		},

		type: INPUT_BUILDER_TYPES.UPLOAD,
	};

	constructor(
		public profileService: ProfileService,
		private toastService: ToastService,
		private translateService: TranslateService,
		public activeModal: NgbActiveModal,
	) {}

	ngOnInit(): void {
		this.initializeModalSchema();
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: 'job_seeker.confirm_your_cv',
			submitLabel: 'talent_acquisition.confirm',
			closeLabel: 'others.cancel',
		};
	}

	updateCv({ fileKey }: { fileKey: string }): void {
		this.profileService
			.updateCv({ fileKey })
			.subscribe({
				next: () => {
					this.profile.cvs = [fileKey];
					this.toastService.showToastMessage({
						message: this.translateService.instant('job_seeker.cv_updated_successfully'),
					});
				},
			})
			.add(() => {
				this.isUploading = false;
			});
	}

	onSubmit(): void {
		if (this.profile.cvs?.length) {
			this.activeModal.close();
		} else {
			this.toastService.showToastMessage({
				message: this.translateService.instant('job_seeker.cv_required'),
				isWarning: true,
			});
		}
	}
}
