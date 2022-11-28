import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { ElasticResponse } from '@shared/models/elastic.model';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable } from 'rxjs';
import { HiringManagerEvaluationResultsComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/shared-applications-list/shared-application-item/hiring-manager-evaluation-results/hiring-manager-evaluation-results.component';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';
import { Admin } from '@shared/models/admin.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { Stage } from '@shared/models/stages.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { PROFILE_SHARE_STATUS } from '@shared/constants/stages';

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
	activeInterview: InterviewGETModel | undefined;
	evaluationResults: EvaluationResult[] = [];
	sharedWithHiringManager: any[] = [];
	currentLang = '';
	evaluationFormLayoutContent = '';
	document = document;
	isApproveReasonRequired = false;
	sharedProfileAction = '';
	constructor(
		private fullNamePipe: FullNamePipe,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private modalService: NgbModal,
		public translateService: TranslateService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private processFilterService: ProcessFiltersService,
	) {}

	ngOnInit(): void {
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
		this.currentLang = this.translateService.currentLang || this.translateService.defaultLang;
		this.getActiveLayout();
		this.checkIfReasonRequired();
		this.getStageToView();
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

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	getHiringManagers(jobPost: JobPostGETModel): boolean {
		const hiringManagersMap: { [key: string]: string } = {};
		jobPost.basic_details?.hiring_managers?.forEach(hiringManagers => {
			hiringManagers.admins.forEach((admin: Admin) => {
				if (admin.can_receive_applicant) {
					hiringManagersMap[admin._id] = this.fullNamePipe.transform(admin);
				}
			});
		});
		if (!Object.keys(hiringManagersMap).length) {
			return false;
		} else {
			return true;
		}
	}

	getHiringManagerString(jobPost: JobPostGETModel): string {
		const hiringManagersMap: { [key: string]: string } = {};
		jobPost.basic_details?.hiring_managers?.forEach(hiringManagers => {
			hiringManagers.admins.forEach((admin: Admin) => {
				if (admin.can_receive_applicant) {
					hiringManagersMap[admin._id] = this.fullNamePipe.transform(admin);
				}
			});
		});
		return Object.values(hiringManagersMap).join(', ');
	}

	isCurrentUserAHiringManagerAtThisJobPost(): boolean {
		return (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
				!!this.jobPost.basic_details.hiring_managers.find(hiringManager =>
					hiringManager.admins.find(admin => admin._id === this.currentUserService.getUserData().user._id),
				))
		);
	}

	openAcceptRejectModal(accept: boolean): void {
		let modalReference;
		if (accept) {
			this.sharedProfileAction = PROFILE_SHARE_STATUS.ACCEPTED;
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.accept_profile';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.comment';
			this.modalConfigInput.validation.required = this.isApproveReasonRequired;
			modalReference = this.modalService.open(AcceptProfileModalComponent);
			modalReference.componentInstance.isApproveReasonRequired = this.isApproveReasonRequired;
		} else {
			this.sharedProfileAction = PROFILE_SHARE_STATUS.REJECTED;
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_profile';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reason_for_rejection';
			this.modalConfigInput.validation.required = true;
			modalReference = this.modalService.open(this.reasonModal);
		}
		modalReference.result.then(
			(result: any) => {
				// accept returns  event: {comment:string,dates?:Date[],timezone?:string}
				this.modalConfirmed(result);
			},
			() => {},
		);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	modalConfirmed(event: { comment: string; dates?: Date[]; timezone?: string }): void {
		this.closeModal();
		if (this.sharedProfileAction === PROFILE_SHARE_STATUS.ACCEPTED && this.application) {
			// accept
			this.talentAcquisitionService
				.acceptApplicant(this.application._id, event.comment, { dates: event.dates, timezone: event.timezone })
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_accepted_successfully', {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.refreshApplicant.emit({});
				});
		} else if (this.application) {
			// reject
			this.talentAcquisitionService.rejectApplicant(this.application._id, event.comment).subscribe(() => {
				this.refreshApplicant.emit({});
				this.toastService.show('talent_acquisition.profile_rejected_successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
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
}
