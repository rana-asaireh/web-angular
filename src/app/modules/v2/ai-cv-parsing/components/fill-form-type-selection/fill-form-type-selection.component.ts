import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { QUEUE_JOB_STATUS } from '@shared/constants/general';
import { QueueCvPopulatingMessageContent } from '@shared/models/socket.model';
import { BrowsingService } from '@shared/services/browsing.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { AiCvParsingService } from '@v2/ai-cv-parsing/ai-cv-parsing-service.service';
import { Subscription } from 'rxjs';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';

@Component({
	selector: 'hyr-fill-form-type-selection',
	templateUrl: './fill-form-type-selection.component.html',
	styleUrls: ['./fill-form-type-selection.component.scss'],
})
export class FillFormTypeSelectionComponent implements OnInit, OnDestroy {
	@Input() jobPostId = '';
	@Input() jobseekerId = '';
	@Input() canShowCancelButton = false;
	@Input() canDismissAllModals = true;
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
			label: 'upload_cv_and_Fill',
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
		[QUEUE_JOB_STATUS.FAILED]: ({
			queueCvPopulatingMessageContent,
		}: {
			queueCvPopulatingMessageContent: QueueCvPopulatingMessageContent;
		}) => this.onPopulatingCvFailed({ queueCvPopulatingMessageContent }),
		[QUEUE_JOB_STATUS.CANCELLED]: () => this.setIsPopulatingCv({ value: false }),
	};

	constructor(
		public modalService: NgbModal,
		private aiCvParsingService: AiCvParsingService,
		private themeService: ThemeService,
		private translateService: TranslateService,
		private browsingService: BrowsingService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.getSystemColors();
	}

	subscribePopulatingCvStatus(): void {
		this.populatingCvStatusSubjectSubscription = this.aiCvParsingService
			.getPopulatingCVMessageContentQueueSubjectByCvTraceId({
				cvTraceId: this.aiCvParsingService.uploadedCvFileKey,
			})
			.subscribe(queueCvPopulatingMessageContent => {
				if (this.canDismissAllModals) {
					this.modalService.dismissAll();
				}

				this.takeActionsDependingOnPopulationCvStatus[queueCvPopulatingMessageContent.status]?.({
					queueCvPopulatingMessageContent,
				});
			});
	}

	setIsPopulatingCv({ value }: { value: boolean }): void {
		this.isPopulatingCv = value;
		this.browsingService.setHasUnsavedChanges({ value });
		this.setIsPopulatingCvValue.emit(value);
	}

	onPopulatingCvCompleted({
		queueCvPopulatingMessageContent,
	}: {
		queueCvPopulatingMessageContent: QueueCvPopulatingMessageContent;
	}): void {
		this.setIsPopulatingCv({ value: false });
		this.populatingCvActionCompleted.emit({ queueCvPopulatingMessageContent });
		this.unsubscribePopulatingCvStatusSubjectSubscription();
	}

	onPopulatingCvFailed({
		queueCvPopulatingMessageContent,
	}: {
		queueCvPopulatingMessageContent: QueueCvPopulatingMessageContent;
	}): void {
		this.setIsPopulatingCv({ value: false });
		const { message, type } = queueCvPopulatingMessageContent?.error || {};
		if (message) {
			this.toastService.show(message, {
				classname: `bg-${type} text-light`,
			});
		}
		this.unsubscribePopulatingCvStatusSubjectSubscription();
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
				jobPostId: this.jobPostId,
				jobseekerId: this.jobseekerId,
			})
			.subscribe(() => {
				this.subscribePopulatingCvStatus();
			});
	}

	handleUploadCv(): void {
		const modalReference = this.aiCvParsingService.openAiUploadCvModal({ isFromJobseekerSide: !!this.jobseekerId });
		modalReference.result
			.then(() => {
				this.submitPopulateCv();
			})
			.catch(() => {});
	}

	openCancelPopulatingCvModal(): void {
		const body = this.translateService.instant('job_seeker.cancel_cv_parsing_message');
		const modalReference = this.aiCvParsingService.openCancelPopulatingCvModal({ body });
		modalReference.result.then(() => {
			this.cancelPopulatingCvAction();
		});
	}

	cancelPopulatingCvAction(): void {
		this.aiCvParsingService.cancelPopulatingCv().subscribe(() => {
			this.setIsPopulatingCv({ value: false });
		});
	}

	cancelShowFillFormTypeSelection(): void {
		this.cancelShowFillFormTypeSelectionClicked.emit();
	}

	unsubscribePopulatingCvStatusSubjectSubscription(): void {
		this.populatingCvStatusSubjectSubscription.unsubscribe();
	}

	setIsCardHovered({ fillTypeKey, isHovered }: { fillTypeKey: string; isHovered: boolean }): void {
		this.isFillRegistrationFormTypeCardHovered[fillTypeKey] = isHovered;
	}

	ngOnDestroy(): void {
		if (this.isPopulatingCv) {
			this.cancelPopulatingCvAction();
		}
		this.unsubscribePopulatingCvStatusSubjectSubscription();
		this.browsingService.setHasUnsavedChanges({ value: false });
	}
}
