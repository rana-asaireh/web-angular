import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { RegistrationFormService } from '../../services/registration-form.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { DOC_EXTENSIONS, INPUT_BUILDER_TYPES, PDF_EXTENSIONS } from '@shared/constants/inputs';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { QueueService } from '@shared/services/queue.service';
import { QUEUE_JOB_STATUS } from '@shared/constants/general';
import { Subscription } from 'rxjs';
import { QueueMessageContent } from '@shared/models/socket.model';

@Component({
	selector: 'hyr-registration-form-fill-type',
	templateUrl: './registration-form-fill-type.component.html',
	styleUrls: ['./registration-form-fill-type.component.scss'],
})
export class RegistrationFormFillTypeComponent implements OnInit, OnDestroy {
	@Output() handleShowingRegistrationForm = new EventEmitter();
	uploadedCvFileKey = '';
	primaryColor = '';
	textColor = '';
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
	queueJobId = '';
	isPopulatingCv = false;
	populatingCvStatusSubjectSubscription = new Subscription();
	takeActionsDependingOnPopulationCvStatus = {
		[QUEUE_JOB_STATUS.WAITING]: () => console.log('s'),
		[QUEUE_JOB_STATUS.ACTIVE]: ({ queueMessageContent }: { queueMessageContent: QueueMessageContent }) =>
			this.onPopulatingCvRunning({ queueMessageContent }),
		[QUEUE_JOB_STATUS.COMPLETED]: ({ queueMessageContent }: { queueMessageContent: QueueMessageContent }) =>
			this.onPopulatingCvCompleted({ queueMessageContent }),
		[QUEUE_JOB_STATUS.FAILED]: ({ queueMessageContent }: { queueMessageContent: QueueMessageContent }) =>
			this.onPopulatingCvFailed({ queueMessageContent }),
		[QUEUE_JOB_STATUS.CANCEL]: ({ queueMessageContent }: { queueMessageContent: QueueMessageContent }) =>
			this.onPopulatingCvCanceled({ queueMessageContent }),
	};

	constructor(
		public registrationFormService: RegistrationFormService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private queueService: QueueService,
	) {}

	ngOnInit(): void {
		this.getSystemColors();
		this.subscribePopulatingCvStatus();
	}

	subscribePopulatingCvStatus(): void {
		this.populatingCvStatusSubjectSubscription = this.registrationFormService.populatingCVMessageContentSubject$.subscribe(
			queueMessageContent => {
				this.takeActionsDependingOnPopulationCvStatus[queueMessageContent.status]?.({ queueMessageContent });
			},
		);
	}

	setIsPopulatingCv({ value }: { value: boolean }): void {
		this.isPopulatingCv = value;
	}

	onPopulatingCvRunning({ queueMessageContent }: { queueMessageContent: QueueMessageContent }): void {
		console.log(queueMessageContent);

		this.setIsPopulatingCv({ value: true });
	}

	onPopulatingCvCompleted({ queueMessageContent }: { queueMessageContent: QueueMessageContent }): void {
		this.setIsPopulatingCv({ value: false });
		const currentUserData = this.currentUserService.getUserData();
		currentUserData.user = { ...currentUserData.user, ...queueMessageContent.jobseeker };
		this.currentUserService.setUserData(currentUserData, true);
		this.navigateToProfile();
	}

	onPopulatingCvFailed({ queueMessageContent }: { queueMessageContent: QueueMessageContent }): void {
		console.log(queueMessageContent);

		this.setIsPopulatingCv({ value: false });
	}

	onPopulatingCvCanceled({ queueMessageContent }: { queueMessageContent: QueueMessageContent }): void {
		console.log(queueMessageContent);
		this.setIsPopulatingCv({ value: false });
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

	submitPopulateCv(): void {
		this.registrationFormService
			.submitPopulateCv({ fileKey: this.uploadedCvFileKey })
			.subscribe(({ queue_job_id }) => {
				this.queueJobId = queue_job_id;
			});
	}

	navigateToProfile(): void {
		this.router.navigate(['/job-seeker/profile']);
	}

	handleUploadCv(): void {
		const modalReference = this.openUploadCvModal();
		modalReference.result
			.then(() => {
				this.submitPopulateCv();
			})
			.catch(() => {});
	}

	cancelPopulatingCv(): void {
		this.queueService.deleteJobFromQueue({ queueJobId: this.queueJobId }).subscribe();
	}

	ngOnDestroy(): void {
		if (this.isPopulatingCv) {
			this.cancelPopulatingCv();
		}
		this.populatingCvStatusSubjectSubscription.unsubscribe();
	}
}
