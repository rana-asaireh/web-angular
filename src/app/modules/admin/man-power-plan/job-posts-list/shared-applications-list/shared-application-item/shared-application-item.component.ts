import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { StageAction } from '@shared/models/stages.model';
import { HiringManagerEvaluationResultsComponent } from './hiring-manager-evaluation-results/hiring-manager-evaluation-results.component';
import { Observable } from 'rxjs';
import { InterviewGETModel } from '@shared/models/interview.model';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { TranslateService } from '@ngx-translate/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { ElasticResponse } from '@shared/models/elastic.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { PROFILE_SHARE_STATUS, STAGE_ACTIONS } from '@shared/constants/stages';
import { DownloadProfileService } from 'src/app/modules/admin/talent-acquisition/services/download-profile.service';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';

@Component({
	selector: 'hyr-shared-application-item',
	templateUrl: './shared-application-item.component.html',
	styleUrls: ['./shared-application-item.component.scss'],
})
export class SharedApplicationItemComponent implements OnInit {
	@Input() application: Applicant | null = null;
	@Input() evaluationFormLayoutContent = '';
	@Output() applicationUpdated = new EventEmitter<any>();
	websiteSettings: WebsiteSettings | undefined;
	isActionButtonsShown: boolean | undefined;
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
	applicant: Applicant | undefined;
	evaluationResults: EvaluationResult[] = [];
	shared: any[] = [];
	actionSubmitted = false;
	isApproveReasonRequired = false;
	sharedProfileAction = '';

	constructor(
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		public translateService: TranslateService,
		private processFilterService: ProcessFiltersService,
		private websiteSettingsService: WebsiteSettingsService,
		private downloadProfileService: DownloadProfileService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		// check if current stage contain profile approval action to show action buttons
		this.isActionButtonsShown = this.application?.current_stage?.actions?.some(
			(currentStageAction: StageAction) => {
				return currentStageAction.name === STAGE_ACTIONS.PROFILE_APPROVAL;
			},
		);
		this.getActiveInterview(this.application?._id).subscribe(data => {
			const responseData = this.processFilterService.parseResponse({ data, page: 1 }).responseData;
			if (responseData.docs.length) {
				this.activeInterview = responseData.docs[0];
				this.applicant = this.activeInterview?.job_application;
				if (this.activeInterview) {
					this.loadEvaluationResults(this.activeInterview._id);
				}
			}
		});
		this.getSharedWithHiringManagerArray();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
			this.checkIfReasonRequired();
		});
	}

	checkIfReasonRequired(): void {
		if (this.websiteSettings) {
			this.isApproveReasonRequired = this.websiteSettings.acceptance_reason_required;
		}
	}

	getSharedWithHiringManagerArray(): void {
		if (this.application) {
			// get the items that are in the current stage
			this.shared = this.application.shared.filter(sharedItem => {
				return sharedItem.stage === this.application?.current_stage.stage._id;
			});
			if (this.shared.length === 2) {
				// if shared has 2 items show the second one => the second one has the hiring manager's action
				this.shared.shift();
			} else if (!this.shared.length) {
				this.shared = [];
				const sharedStageArrays: any[] = [[]];
				let index = 0;
				let currSharedStageId = this.application.shared[0].stage;
				this.application.shared.forEach(sharedItem => {
					if (sharedItem.stage === currSharedStageId) {
						sharedStageArrays[index].push(sharedItem);
					} else {
						currSharedStageId = sharedItem.stage;
						sharedStageArrays.push([]);
						index++;
						sharedStageArrays[index].push(sharedItem);
					}
				});
				sharedStageArrays.forEach((sharedStageArray: any[]) => {
					if (sharedStageArray.length) {
						if (sharedStageArray.some(sharedItem => sharedItem.hasOwnProperty('accepted'))) {
							// if we have an action from the hiring manager show the action
							this.shared.push(sharedStageArray[1]);
						} else {
							this.shared.push(sharedStageArray[0]);
						}
					}
				});
			}
			this.actionSubmitted = this.shared.some(sharedItem => sharedItem.hasOwnProperty('accepted'));
		}
	}

	getHiringManagerName(hiringMgrId: string): string {
		const fullNamePipe = new FullNamePipe();
		return fullNamePipe.transform(this.application?.by?.find(admin => admin._id === hiringMgrId));
	}

	openAcceptRejectModal(accept: boolean): void {
		this.openAcceptRejectModalObservable(accept).subscribe(() => {});
	}

	openAcceptRejectModalObservable(accept: boolean): Observable<void> {
		return new Observable<void>(subscribe => {
			let modalReference: NgbModalRef;
			if (accept) {
				// this.modalConfigInput.labels.modalTitle = 'talent_acquisition.accept_profile';
				this.sharedProfileAction = PROFILE_SHARE_STATUS.ACCEPTED;
				modalReference = this.modalService.open(AcceptProfileModalComponent);
				this.modalConfigInput.validation.required = this.isApproveReasonRequired;
				modalReference.componentInstance.isApproveReasonRequired = this.isApproveReasonRequired;
			} else {
				this.modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_profile';
				this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reason_for_rejection';
				this.modalConfigInput.validation.required = true;
				modalReference = this.modalService.open(ReasonInputModalComponent);
				modalReference.componentInstance.config = this.modalConfigInput;
				this.sharedProfileAction = PROFILE_SHARE_STATUS.REJECTED;
			}
			modalReference.result.then((result: { comment: string; dates?: Date[]; timezone?: string }) => {
				subscribe.next();
				// accept returns  event: {comment:string,dates?:Date[],timezone?:string}
				this.modalConfirmed(result);
			});
		});
	}

	modalConfirmed(event: { comment: string; dates?: Date[]; timezone?: string }): void {
		if (this.sharedProfileAction === PROFILE_SHARE_STATUS.ACCEPTED && this.application) {
			// accept
			this.talentAcquisitionService
				.acceptApplicant(this.application._id, event.comment, { dates: event.dates, timezone: event.timezone })
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_accepted_successfully', {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.applicationUpdated.emit();
				});
		} else if (this.application) {
			// reject
			this.talentAcquisitionService.rejectApplicant(this.application._id, event.comment).subscribe(() => {
				this.toastService.show('talent_acquisition.profile_rejected_successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.applicationUpdated.emit();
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
		modalReference.componentInstance.applicant = this.applicant;
	}

	openCandidateProfileForAccept(jobseeker: JobSeeker): void {
		this.talentAcquisitionService.getApplicantProfile(jobseeker._id || '').subscribe((profile: any) => {
			this.downloadProfileService
				.viewProfileWithActions(profile)
				.subscribe((result: { modalReference: NgbModalRef; accept: boolean }) => {
					this.openAcceptRejectModalObservable(result.accept).subscribe(() => {
						result.modalReference.dismiss();
					});
				});
		});
	}
}
