import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { RegistrationFormService } from '../../services/registration-form.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { DOC_EXTENSIONS, INPUT_BUILDER_TYPES, PDF_EXTENSIONS } from '@shared/constants/inputs';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-registration-form-fill-type',
	templateUrl: './registration-form-fill-type.component.html',
	styleUrls: ['./registration-form-fill-type.component.scss'],
})
export class RegistrationFormFillTypeComponent implements OnInit {
	@Output() handleShowingRegistrationForm = new EventEmitter();
	uploadedCvFileKey = '';
	primaryColor = '';
	textColor = '';
	isParsingCv = false;
	fillRegistrationFormTypeKeys = {
		fillManually: 'fill_manually',
		cvParsing: 'cv_parsing',
	};
	isFillRegistrationFormTypeCardHovered = {
		[this.fillRegistrationFormTypeKeys.cvParsing]: false,
		[this.fillRegistrationFormTypeKeys.fillManually]: false,
	};
	fillRegistrationFormTypes = [
		{
			key: this.fillRegistrationFormTypeKeys.cvParsing,
			icon: 'ri-user-2-fill',
			label: 'upload_cv_&_Fill',
		},
		{
			key: this.fillRegistrationFormTypeKeys.fillManually,
			icon: 'ri-building-4-fill',
			label: 'fill_manually',
		},
	];

	fillRegistrationFormTypeActions = {
		[this.fillRegistrationFormTypeKeys.cvParsing]: () => this.handleUploadCv(),
		[this.fillRegistrationFormTypeKeys.fillManually]: () => this.handleShowingRegistrationForm.emit(),
	};

	constructor(
		private registrationFormService: RegistrationFormService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getSystemColors();
	}

	getSystemColors(): void {
		const documentElement = getComputedStyle(document.documentElement);
		this.primaryColor = documentElement.getPropertyValue('--primary');
		this.textColor = documentElement.getPropertyValue('--text');
	}

	onFillRegistrationFormTypeCardClicked({
		fillRegistrationFormTypeKey,
	}: {
		fillRegistrationFormTypeKey: string;
	}): void {
		this.fillRegistrationFormTypeActions[fillRegistrationFormTypeKey]();
	}

	openUploadCvModal(): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant('job_seeker.upload_your_cv');
		modalReference.componentInstance.hint = this.translateService.instant('job_seeker.upload_your_cv_message');
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.submitLabel = 'others.upload';
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		modalReference.componentInstance.confirmationType = 'submit';
		this.generateUploadCvModalInputSchema({ modalReference });
		return modalReference;
	}

	generateUploadCvModalInputSchema({ modalReference }: { modalReference: NgbModalRef }): void {
		const stopLoading = () => {
			modalReference.componentInstance.isLoading = false;
		};

		const uploadFailed = () => {
			stopLoading();
		};

		const fileUploaded = ({ fileKey }: { fileKey: string }) => {
			this.uploadedCvFileKey = fileKey;
			stopLoading();
		};

		const uploadStarted = () => {
			this.uploadedCvFileKey = '';
			modalReference.componentInstance.isLoading = true;
		};

		modalReference.componentInstance.inputs = [
			{
				type: INPUT_BUILDER_TYPES.UPLOAD,
				key: 'cv',
				label: 'job_seeker.cv_new',
				config: {
					hideTopLabel: true,
					icon: 'ri-file-pdf-line',
					accept: '.pdf,.doc,.docx',
					extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
					uploadStarted,
					fileUploaded,
					uploadFailed,
				},
				validations: {
					exists: true,
				},
			},
		];
	}

	submitFillDataByCvFile(): void {
		this.isParsingCv = true;
		this.registrationFormService.submitFillDataByCvFile({ fileKey: this.uploadedCvFileKey }).subscribe(
			newUserData => {
				const currentUserData = this.currentUserService.getUserData();
				currentUserData.user = { ...currentUserData.user, ...newUserData };
				this.currentUserService.setUserData(currentUserData, true);
				this.navigateToProfile();
			},
			() => {
				this.isParsingCv = false;
			},
		);
	}

	navigateToProfile(): void {
		this.router.navigate(['/job-seeker/profile']);
	}

	handleUploadCv(): void {
		const modalReference = this.openUploadCvModal();
		modalReference.result
			.then(() => {
				this.submitFillDataByCvFile();
			})
			.catch(() => {});
	}
}
