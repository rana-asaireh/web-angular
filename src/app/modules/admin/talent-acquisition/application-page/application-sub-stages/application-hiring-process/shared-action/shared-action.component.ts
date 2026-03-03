import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { ElasticResponse } from '@shared/models/elastic.model';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable } from 'rxjs';
import { HiringManagerEvaluationResultsComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/shared-applications-list/hiring-manager-evaluation-results/hiring-manager-evaluation-results.component';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';
import { Admin } from '@shared/models/admin.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { Stage } from '@shared/models/stages.model';

import { PROFILE_SHARE_STATUS } from '@shared/constants/stages';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { AcceptProfileModalPayload } from '@shared/models/accept-profile-modal.model';
import { Translation } from '@shared/models/translations.model';

@Component({
	selector: 'hyr-shared-action',
	templateUrl: './shared-action.component.html',
	styleUrls: ['./shared-action.component.scss'],
})
export class SharedActionComponent implements OnInit, OnChanges {
	@Input() websiteSettings!: WebsiteSettings;
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	@Input() editableMode = true;
	@Input() stageToView: Stage | undefined;
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	@ViewChild('reasonModal') reasonModal: any;
	sharedProfileActionModal!: NgbModalRef;
	modalConfigInput = {
		labels: {
			modalTitle: '',
			textAreaLabel: '',
			confirmButtonLabel: 'talent_acquisition.save',
			cancelButtonLabel: 'talent_acquisition.cancel',
		},
		validation: {
			required: true,
			min: 10,
			max: 255,
		},
	};
	hiringManagersList: string[] = [];
	activeInterview: InterviewGETModel | undefined;
	evaluationResults: Evaluation[] = [];
	sharedWithHiringManager: any[] = [];
	currentLang = '';
	evaluationFormLayoutContent = '';
	document = document;
	isApproveReasonRequired = false;
	sharedProfileAction = '';
	APPROVAL_STATUS = APPROVAL_STATUS;
	isLoading = false;
	commaTranslate = '';

	constructor(
		private fullNamePipe: FullNamePipe,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private modalService: NgbModal,
		public translateService: TranslateService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private processFilterService: ProcessFiltersService,
	) {
		this.currentLang = this.translateService.currentLang || this.translateService.defaultLang;
	}

	ngOnInit(): void {
		this.commaTranslate = this.translateService.instant('others.comma_v4');
		if (this.application) {
			this.getActiveInterview(this.application?._id).subscribe(data => {
				const responseData = this.processFilterService.parseResponse({ data, page: 1 }).responseData;
				if (responseData.docs.length) {
					this.activeInterview = responseData.docs[0];
					if (this.activeInterview) {
						this.loadEvaluationResults(this.activeInterview._id);
					}
				}
			});
		}
		this.getActiveLayout();
		this.checkIfReasonRequired();
		this.getStageToView();
		this.getHiringManagers(this.jobPost);
	}

	getStageToView(): void {
		if (!this.editableMode) {
			this.talentAcquisitionService.stageToViewObservable$.subscribe((stageToView: Stage) => {
				this.sharedWithHiringManager = this.application.shared.filter(
					sharedItem => sharedItem.stage === stageToView._id,
				);
			});
		} else {
			this.sharedWithHiringManager = this.application.shared.filter(
				sharedItem => sharedItem.stage === this.application?.current_stage.stage._id,
			);
		}
	}

	checkIfReasonRequired(): void {
		if (this.websiteSettings) {
			this.isApproveReasonRequired = this.websiteSettings.acceptance_reason_required;
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.stageToView?.currentValue) {
			this.getStageToView();
		}
		if (changes.application && changes.application.currentValue) {
			this.sharedWithHiringManager = this.application.shared.filter(
				sharedItem => sharedItem.stage === this.application?.current_stage.stage._id,
			);
		}
	}
	getRolesByString({ index }: { index: number }): string {
		const rolesData = this.sharedWithHiringManager[index]?.roles || [];
		return rolesData
			.map(
				(role: { translations: Translation; name: string }) =>
					role?.translations?.[this.currentLang.toUpperCase()].name || role.name,
			)
			.join(this.commaTranslate);
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	getHiringManagers(jobPost: JobPostGETModel): void {
		jobPost.basic_details?.hiring_managers?.forEach(hiringManagers => {
			hiringManagers.admins.forEach((admin: Admin) => {
				if (admin.can_receive_applicant) {
					this.hiringManagersList.push(this.fullNamePipe.transform(admin));
				}
			});
		});
	}

	isCurrentUserAHiringManagerAtThisJobPost(): boolean {
		return (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
				!!this.jobPost.basic_details.hiring_managers.find(hiringManager =>
					hiringManager.admins.find(admin => admin._id === this.currentUserService.getUserData().user._id),
				))
		);
	}

	setSharedProfileActionModalLoading({ isLoading }: { isLoading: boolean }) {
		const componentInstance = this.sharedProfileActionModal.componentInstance;
		if (componentInstance) {
			componentInstance.isLoading = isLoading;
		}
	}

	openAcceptRejectModal(accept: boolean): void {
		this.sharedProfileAction = accept ? PROFILE_SHARE_STATUS.ACCEPTED : PROFILE_SHARE_STATUS.REJECTED;

		this.sharedProfileActionModal = this.modalService.open(accept ? AcceptProfileModalComponent : this.reasonModal);

		const componentInstance = this.sharedProfileActionModal.componentInstance;
		if (accept) {
			this.modalConfigInput.validation.required = this.isApproveReasonRequired;
			componentInstance.isApproveReasonRequired = this.isApproveReasonRequired;
			componentInstance.enableCandidateSuggestedInterviewDates = true;
			componentInstance.onAcceptReject = (result: AcceptProfileModalPayload) => {
				this.modalConfirmed(result);
			};
		} else {
			this.modalConfigInput = {
				...this.modalConfigInput,
				labels: {
					...this.modalConfigInput.labels,
					modalTitle: 'talent_acquisition.reject_profile',
					textAreaLabel: 'talent_acquisition.reason_for_rejection',
				},
				validation: {
					...this.modalConfigInput.validation,
					required: true,
				},
			};
			this.sharedProfileActionModal.result.then((result: AcceptProfileModalPayload) => {
				this.modalConfirmed(result);
			});
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	modalConfirmed(event: AcceptProfileModalPayload): void {
		this.isLoading = true;
		this.setSharedProfileActionModalLoading({ isLoading: true });
		if (this.sharedProfileAction === PROFILE_SHARE_STATUS.ACCEPTED && this.application) {
			// accept
			this.talentAcquisitionService
				.acceptApplicant({
					applicant: this.application._id,
					reason: event.comment,
					dates: { dates: event.dates, timezone: event.timezone },
					interviewType: event.interviewType,
				})
				.subscribe({
					next: () => {
						this.toastService.showToastMessage({
							message: this.translateService.instant('talent_acquisition.profile_accepted_successfully'),
						});
						this.refreshApplicant.emit({});
						this.closeModal();
					},
					error: () => {
						this.isLoading = false;
						this.setSharedProfileActionModalLoading({ isLoading: false });
					},
				});
		} else if (this.application) {
			// reject
			this.talentAcquisitionService.rejectApplicant(this.application._id, event.comment).subscribe({
				next: () => {
					this.refreshApplicant.emit({});
					this.toastService.show('talent_acquisition.profile_rejected_successfully', {
						classname: 'bg-success text-light',
					});
					this.closeModal();
				},
				error: () => {
					this.isLoading = false;
					this.setSharedProfileActionModalLoading({ isLoading: false });
				},
			});
		}
	}

	getActiveInterview(applicationId = ''): Observable<ElasticResponse> {
		return this.talentAcquisitionService.getInterviews({ active_interview: 'active' }, applicationId);
	}

	loadEvaluationResults(interviewId: string): void {
		this.talentAcquisitionService.getEvaluationResults(interviewId).subscribe(data => {
			this.evaluationResults = data;
		});
	}

	viewEvaluationResults(): void {
		const modalReference = this.modalService.open(HiringManagerEvaluationResultsComponent, { centered: true });
		modalReference.componentInstance.activeInterview = this.activeInterview;
		modalReference.componentInstance.evaluationResults = this.evaluationResults;
		modalReference.componentInstance.evaluationFormLayoutContent = this.evaluationFormLayoutContent;
	}

	openReasonModal(reason: string): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.reason_v2');
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.body = reason;
	}
}
