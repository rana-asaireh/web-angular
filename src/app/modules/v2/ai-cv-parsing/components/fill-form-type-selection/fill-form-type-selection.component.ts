import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { QUEUE_JOB_STATUS } from '@shared/constants/general';
import { QueueCvPopulatingMessageContent } from '@shared/models/socket.model';
import { AiCvParsingService } from '@v2/ai-cv-parsing/ai-cv-parsing-service.service';
import { Subscription } from 'rxjs';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { RegistrationFormService } from 'src/app/modules/job-seeker/registration-form/services/registration-form.service';

@Component({
	selector: 'hyr-fill-form-type-selection',
	templateUrl: './fill-form-type-selection.component.html',
	styleUrls: ['./fill-form-type-selection.component.scss'],
})
export class FillFormTypeSelectionComponent implements OnInit, OnDestroy {
	@Input() jobPostId = '';
	@Input() jobseekerId = '';
	@Input() isShowCancelButton = false;
	@Output() fillFormManuallyClicked = new EventEmitter();
	@Output() populatingCvActionCompleted = new EventEmitter();
	@Output() cancelShowFillFormTypeSelectionClicked = new EventEmitter();
	@Output() setIsPopulatingCvValue = new EventEmitter();
	isPopulatingCv = false;
	populatingCvStatusSubjectSubscription = new Subscription();
	primaryColor = '';
	textColor = '';
	fillFormTypeKeys = {
		fillManually: 'fill_manually',
		cvParsing: 'cv_parsing',
	};
	isFillRegistrationFormTypeCardHovered = {
		[this.fillFormTypeKeys.cvParsing]: false,
		[this.fillFormTypeKeys.fillManually]: false,
	};
	fillRegistrationFormTypes = [
		{
			key: this.fillFormTypeKeys.cvParsing,
			icon: 'ri-user-2-fill',
			label: 'upload_cv_&_Fill',
		},
		{
			key: this.fillFormTypeKeys.fillManually,
			icon: 'ri-building-4-fill',
			label: 'fill_manually',
		},
	];

	fillRegistrationFormTypeActions = {
		[this.fillFormTypeKeys.cvParsing]: () => this.handleUploadCv(),
		[this.fillFormTypeKeys.fillManually]: () => this.fillFormManuallyClicked.emit(),
	};
	takeActionsDependingOnPopulationCvStatus = {
		[QUEUE_JOB_STATUS.WAITING]: () => this.setIsPopulatingCv({ value: false }),
		[QUEUE_JOB_STATUS.ACTIVE]: () => this.setIsPopulatingCv({ value: true }),
		[QUEUE_JOB_STATUS.COMPLETED]: ({
			queueCvPopulatingMessageContent,
		}: {
			queueCvPopulatingMessageContent: QueueCvPopulatingMessageContent;
		}) => this.onPopulatingCvCompleted({ queueCvPopulatingMessageContent }),
		[QUEUE_JOB_STATUS.FAILED]: () => this.setIsPopulatingCv({ value: false }),
		[QUEUE_JOB_STATUS.CANCELLED]: () => this.setIsPopulatingCv({ value: false }),
	};

	constructor(
		public registrationFormService: RegistrationFormService,
		public modalService: NgbModal,
		private aiCvParsingService: AiCvParsingService,
		private themeService: ThemeService,
	) {}

	ngOnInit(): void {
		this.getSystemColors();
	}

	subscribePopulatingCvStatus(): void {
		this.populatingCvStatusSubjectSubscription = this.registrationFormService
			.getPopulatingCVMessageContentQueueSubjectByCvTraceId({
				cvTraceId: this.aiCvParsingService.uploadedCvFileKey,
			})
			.subscribe(queueCvPopulatingMessageContent => {
				this.takeActionsDependingOnPopulationCvStatus[queueCvPopulatingMessageContent.status]?.({
					queueCvPopulatingMessageContent,
				});
			});
	}

	setIsPopulatingCv({ value }: { value: boolean }): void {
		this.isPopulatingCv = value;
		this.setIsPopulatingCvValue.emit(value);
	}

	onPopulatingCvCompleted({
		queueCvPopulatingMessageContent,
	}: {
		queueCvPopulatingMessageContent: QueueCvPopulatingMessageContent;
	}): void {
		console.log(queueCvPopulatingMessageContent);
		this.setIsPopulatingCv({ value: false });
		this.populatingCvActionCompleted.emit({ queueCvPopulatingMessageContent });
	}

	getSystemColors(): void {
		const { primary_color, text_color } = this.themeService.getSystemColors();
		this.primaryColor = primary_color;
		this.textColor = text_color;
	}

	onFillRegistrationFormTypeCardClicked({
		fillRegistrationFormTypeKey,
	}: {
		fillRegistrationFormTypeKey: string;
	}): void {
		this.fillRegistrationFormTypeActions[fillRegistrationFormTypeKey]();
	}

	submitPopulateCv(): void {
		this.aiCvParsingService
			.submitPopulateCv({
				fileKey: this.aiCvParsingService.uploadedCvFileKey,
				jobPost: this.jobPostId,
				jobseekerId: this.jobseekerId,
			})
			.subscribe(() => {
				this.subscribePopulatingCvStatus();
			});
	}

	handleUploadCv(): void {
		const modalReference = this.aiCvParsingService.openAiUploadCvModal();
		modalReference.result
			.then(() => {
				this.submitPopulateCv();
			})
			.catch(() => {});
	}

	cancelPopulatingCv(): void {
		this.aiCvParsingService.cancelPopulatingCv().subscribe();
	}

	cancelShowFillFormTypeSelection(): void {
		this.cancelShowFillFormTypeSelectionClicked.emit();
	}

	ngOnDestroy(): void {
		if (this.isPopulatingCv) {
			this.cancelPopulatingCv();
		}
		this.populatingCvStatusSubjectSubscription.unsubscribe();
	}
}
