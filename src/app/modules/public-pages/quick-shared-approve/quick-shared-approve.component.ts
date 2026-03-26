import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../admin/talent-acquisition/services/talent-acquisition.service';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { ApplicationDetailService } from '../../admin/talent-acquisition/application-page/application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { ActionStatus, OfferDocument, PublicAction } from '@shared/models/public-action-modal';
import { Applicant, ApplicantDocument, JobSeeker } from '@shared/models/applicant';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';

import { JobPostListService } from '../../admin/man-power-plan/job-posts-list/job-post-list.service';
import { JOB_POST_ITEM_ACTIONS } from '@shared/constants/jobs';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Observable, Subscriber } from 'rxjs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Stage } from '@shared/models/stages.model';
import { capitalizeSentences } from '@shared/utilities/string';
import { REDIRECT_AFTER_LONG_TIME, OFFER_INVITATION_STATUS, SHARED_ITEM_STATUS } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { OfferRequisitionService } from '@modules/admin/offer-settings/offer-requisition/services/offer-requisition.service';
import { ProfileService } from '@modules/v2/profile-v2/services/profile.service';
import { EducationInformation } from '@shared/models/profile.model';
import { AcceptProfileModalPayload } from '@shared/models/accept-profile-modal.model';
import {
	AccessRequestStatus,
	AdminAccessRequestItem,
} from '@modules/v2/admin-access-requests/models/admin-access-request.model';
import { UpdateAccessRequestStatusModalComponent } from '@modules/v2/admin-access-requests/components/update-access-request-status-modal/update-access-request-status-modal.component';
import { OrgStructureUnitsService } from '@modules/admin/org-structure/org-structure-units/services/org-structure-units.service';
import { CanAssignRecruitersResponse } from '@shared/models/org-structure';

@Component({
	selector: 'hyr-quick-shared-approve',
	templateUrl: './quick-shared-approve.component.html',
	styleUrls: ['./quick-shared-approve.component.scss'],
})
export class QuickSharedApproveComponent implements OnInit, OnDestroy {
	PUBLIC_PAGE_ACTIONS = {
		PROFILE_ACTION: 'profile-action',
		APPROVER_OFFER_ACTION: 'offer-action',
		JOB_REQUISITION_ACTION: 'job-requisition-action',
		INTERVIEW_ACTION: 'interview-action',
		CANDIDATE_OFFER_ACTION: 'candidate-offer-action',
		ON_SITE_SIGNATURE: 'on-site-signature',
		UPDATE_EDUCATION_INFORMATION: 'update-education-information',
		ADMIN_ACCESS_REQUEST: 'admin-access-request',
	};
	application!: Applicant;
	jobSeeker!: JobSeeker;
	offer!: HireOfferModel;
	jobPost!: JobPostGETModel;
	approver!: Admin | JobSeeker;
	interview!: InterviewGETModel;
	interviewSlot!: InterviewGETModel;
	actionStatus!: ActionStatus;
	interviews?: InterviewGETModel[];
	documents?: ApplicantDocument[];
	applicationDocuments?: OfferDocument[];
	adminAccessRequest?: AdminAccessRequestItem;
	offerStage?: Stage;
	sharedProfileActionModal!: NgbModalRef;
	showPublicAction = false;
	actionType = '';
	actionToken = '';
	isApproveReasonRequired = false;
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
	invalidStage = false;
	websiteSettings!: WebsiteSettings;
	isActionButtonDisabled = false;
	currentStageName!: string;
	showJustLastOrgUnit = true;
	isLoading = true;
	SHARED_ITEM_STATUS = SHARED_ITEM_STATUS;
	firstTimeCandidateOfferActionTakenStatus = this.SHARED_ITEM_STATUS.WAITING;
	timeoutNavigation?: NodeJS.Timeout;
	canAssignRecruiter = false;
	publicActionData!: PublicAction;

	constructor(
		private jobPostListService: JobPostListService,
		private route: ActivatedRoute,
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private applicationDetailService: ApplicationDetailService,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		private offerRequisitionService: OfferRequisitionService,
		private currentUserService: CurrentUserService,
		private profileService: ProfileService,
		private orgStructureUnitsService: OrgStructureUnitsService,
	) {}

	ngOnInit(): void {
		this.setVariablesFromRouter();
		this.loadWebsiteSettings();
	}

	setVariablesFromRouter(): void {
		this.route.queryParams.subscribe(params => {
			this.actionToken = params.action;
			this.setupPageData(params.action);
		});
	}

	loadWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		const { acceptance_reason_required, can_assign_recruiter } = this.websiteSettings || {};

		this.isApproveReasonRequired = acceptance_reason_required;
		this.canAssignRecruiter = can_assign_recruiter;
	}

	setupPageData(id: string): void {
		this.applicationDetailService.getSharedActionDetails(id).subscribe(
			(data: PublicAction) => {
				if (data) {
					this.publicActionData = data;
					if (
						data.action === this.PUBLIC_PAGE_ACTIONS.APPROVER_OFFER_ACTION &&
						data.offer?.stage !== data.job_application?.current_stage?.stage?._id
					) {
						this.invalidStage = true;
						this.automaticallyNavigateToDefaultUserPage();
					} else {
						if (data?.job_application && data.action !== this.PUBLIC_PAGE_ACTIONS.JOB_REQUISITION_ACTION) {
							this.application = data.job_application;
							this.jobSeeker = data?.job_application?.jobseeker;
							this.jobPost = data?.job_application?.job_post;
							this.interviews = data.interviews;
							this.documents = data.documents;
							this.offerStage = this.application?.job_post.stages_clone?.find((stage: Stage) => {
								return stage._id === this.application?.current_stage.stage._id;
							});
							this.adminAccessRequest = data.admin_access_request;
						} else if (data?.job_post) {
							this.jobPost = data.job_post;
						}
						if (data?.interview) {
							this.interview = data?.interview;
						} else if (data?.interview_slot) {
							this.interviewSlot = data?.interview_slot;
						}
						if (data?.action_status) {
							this.actionStatus = data.action_status;
							this.automaticallyNavigateToDefaultUserPage();
						}

						this.offer = data?.offer;
						this.approver = data?.approver;
						this.actionType = data?.action;
						this.applicationDocuments = data?.selected_offer_documents;
						this.setShowJustLastOrgUnit();
						this.showPublicAction = !!!data.action_status;
						this.currentStageName = this.getCurrentStageName();
					}
					this.isLoading = false;
				}
			},
			(error: HttpErrorResponse) => {
				this.isLoading = false;
				if (error.status === 406 && error.url?.includes('/files')) {
					this.router.navigate(['/page-not-found']);
				}
			},
		);
	}

	setShowJustLastOrgUnit(): void {
		const { show_last_org_unit_only_interview_easy_approval = false, hide_org_easy_offer_approval = false } =
			this.websiteSettings ?? {};

		const { INTERVIEW_ACTION, APPROVER_OFFER_ACTION, CANDIDATE_OFFER_ACTION } = this.PUBLIC_PAGE_ACTIONS;

		const isInterviewAction = this.actionType === INTERVIEW_ACTION;
		const isOfferAction = [APPROVER_OFFER_ACTION, CANDIDATE_OFFER_ACTION].includes(this.actionType);

		this.showJustLastOrgUnit =
			(show_last_org_unit_only_interview_easy_approval && isInterviewAction) ||
			(hide_org_easy_offer_approval && isOfferAction);
	}

	automaticallyNavigateToDefaultUserPage(): void {
		if (this.currentUserService.isCurrentUserLoggedIn()) {
			this.timeoutNavigation = setTimeout(() => {
				this.currentUserService.redirectToDefaultPage();
			}, REDIRECT_AFTER_LONG_TIME);
		}
	}

	acceptOffer(
		offerId: string,
		approveData: { pad_signature?: string; signature_image: string; reason?: string },
	): void {
		if (!this.isApproveReasonRequired && !approveData.reason) {
			// if the reason is not required & empty, we should not send the reason to the server so the server does not apply validation to it
			delete approveData.reason;
		}
		this.applicationDetailService
			.offerActionForApprovers({ status: 1, offerId, ...approveData, approverId: this.approver._id })
			.subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.stage_name_approved_successfully', {
							stageName: capitalizeSentences(this.currentStageName),
						}),
						{
							classname: 'bg-success text-light',
						},
					);
					this.showPublicAction = false;
					this.automaticallyNavigateToDefaultUserPage();
				},
				_ => {
					this.isActionButtonDisabled = false;
				},
			);
	}

	rejectOffer(offerId: string, reason: string): void {
		this.applicationDetailService
			.offerActionForApprovers({
				status: 0,
				reason,
				offerId,
				approverId: this.approver._id,
			})
			.subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.stage_name_rejected_successfully', {
							stageName: capitalizeSentences(this.currentStageName),
						}),
						{
							classname: 'bg-success text-light',
						},
					);
					this.showPublicAction = false;
					this.automaticallyNavigateToDefaultUserPage();
				},
				_ => {
					this.isActionButtonDisabled = false;
				},
			);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	setSharedProfileActionModalLoading({ isLoading }: { isLoading: boolean }) {
		this.sharedProfileActionModal.componentInstance.isLoading = isLoading;
	}

	openProfileActionModal(action: boolean): Observable<void> {
		return new Observable<void>(subscribe => {
			this.sharedProfileActionModal = this.modalService.open(
				action ? AcceptProfileModalComponent : ReasonInputModalComponent,
			);
			const componentInstance = this.sharedProfileActionModal.componentInstance;
			if (action) {
				componentInstance.enableCandidateSuggestedInterviewDates = true;
				componentInstance.isApproveReasonRequired = this.isApproveReasonRequired;
				componentInstance.onAcceptReject = (data: AcceptProfileModalPayload) => {
					this.confirmSharedProfileModal({ action, data, subscribe });
				};
			} else {
				this.sharedProfileActionModal.result.then(
					(data: AcceptProfileModalPayload) => {
						this.confirmSharedProfileModal({ action, data, subscribe });
					},
					() => {},
				);
			}
			componentInstance.config = this.modalConfigInput;
			componentInstance.enableNotifyCandidate = false;
		});
	}

	confirmSharedProfileModal({
		action,
		data,
		subscribe,
	}: {
		action: boolean;
		data: AcceptProfileModalPayload;
		subscribe: Subscriber<void>;
	}) {
		this.setSharedProfileActionModalLoading({ isLoading: true });
		if (action) {
			this.talentAcquisitionService
				.acceptApplicant({
					applicant: this.application._id,
					reason: data.comment,
					dates: { dates: data.dates, timezone: data.timezone },
					approverId: this.approver._id,
					interviewType: data.interviewType,
				})
				.subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.profile_accepted_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.showPublicAction = false;
					this.automaticallyNavigateToDefaultUserPage();
					this.sharedProfileActionModal?.close();
					subscribe.next();
				})
				.add(() => this.setSharedProfileActionModalLoading({ isLoading: false }));
		} else {
			this.talentAcquisitionService
				.rejectApplicant(this.application._id, data.comment, this.approver._id)
				.subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.profile_rejected_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.showPublicAction = false;
					this.automaticallyNavigateToDefaultUserPage();
					this.sharedProfileActionModal?.close();
					subscribe.next();
				})
				.add(() => this.setSharedProfileActionModalLoading({ isLoading: false }));
		}
	}

	openOfferActionModal(offerActionData: { offerId: string; action: boolean }): void {
		const query = `signature=true&approverId=${this.approver._id}`;
		if (offerActionData.action) {
			this.isActionButtonDisabled = true;
			this.offerRequisitionService
				.openAcceptOfferModal({
					offerId: offerActionData.offerId,
					queryParams: query,
					isApproveReasonRequired: this.isApproveReasonRequired,
					stageName: this.currentStageName,
				})
				.subscribe({
					next: modal => {
						modal.result.then(
							result => {
								this.isActionButtonDisabled = true;
								if (result) {
									this.acceptOffer(offerActionData.offerId, result);
								}
							},
							() => {
								this.isActionButtonDisabled = false;
							},
						);
					},
					error: () => {
						this.isActionButtonDisabled = false;
					},
				});
		} else {
			const modalReference = this.modalService.open(ReasonInputModalComponent, { centered: true });
			modalReference.componentInstance.config = this.modalConfigInput;
			modalReference.componentInstance.enableNotifyCandidate = false;
			modalReference.result.then(
				data => {
					this.isActionButtonDisabled = true;
					this.rejectOffer(offerActionData.offerId, data.comment);
				},
				() => {
					this.isActionButtonDisabled = false;
				},
			);
		}
	}

	initActionModal(actionType: string, action: boolean): void {
		const textAreaLabel = action ? 'talent_acquisition.comment' : 'talent_acquisition.reject_reason';
		const actionModalInit = {
			[this.PUBLIC_PAGE_ACTIONS.PROFILE_ACTION]: {
				title: action ? 'talent_acquisition.accept_profile' : 'talent_acquisition.reject_profile',
				commentRequired: !action,
				confirmButtonLabel: 'talent_acquisition.save',
			},
			[this.PUBLIC_PAGE_ACTIONS.APPROVER_OFFER_ACTION]: {
				title: action
					? this.translateService.instant('job_seeker.stage_name_accept_offer', {
							stageName: capitalizeSentences(this.currentStageName),
					  })
					: this.translateService.instant('job_seeker.stage_name_reject_offer', {
							stageName: capitalizeSentences(this.currentStageName),
					  }),
				confirmButtonLabel: action ? 'talent_acquisition.acccept' : 'talent_acquisition.reject',
				commentRequired: !action,
			},
			[this.PUBLIC_PAGE_ACTIONS.JOB_REQUISITION_ACTION]: {
				title: action ? 'talent_acquisition.accept' : 'talent_acquisition.reject',
				confirmButtonLabel: action ? 'talent_acquisition.approve_the_job' : 'talent_acquisition.reject',
				commentRequired: !action,
			},
			[this.PUBLIC_PAGE_ACTIONS.CANDIDATE_OFFER_ACTION]: {
				title: this.translateService.instant('job_seeker.stage_name_reject_offer', {
					stageName: capitalizeSentences(this.currentStageName),
				}),
				confirmButtonLabel: 'talent_acquisition.reject',
				commentRequired: !action,
			},
			[this.PUBLIC_PAGE_ACTIONS.ADMIN_ACCESS_REQUEST]: {
				confirmButtonLabel: 'talent_acquisition.reject_reason',
				commentRequired: false,
			},
		};
		this.modalConfigInput.labels.modalTitle = actionModalInit[actionType].title;
		this.modalConfigInput.labels.textAreaLabel = textAreaLabel;
		this.modalConfigInput.validation.required = actionModalInit[actionType].commentRequired;
		this.modalConfigInput.labels.confirmButtonLabel = actionModalInit[actionType].confirmButtonLabel;
	}

	openJobRequisitionActionModal(action: boolean): void {
		if (action) {
			this.canAssignRecruiter
				? this.checkIfCanAssignRecruiter({ action })
				: this.openJobRequestionDefaultModal({ action });
		} else {
			const modalReference = this.modalService.open(ReasonInputModalComponent, { centered: true });
			modalReference.componentInstance.config = this.modalConfigInput;
			modalReference.componentInstance.enableNotifyCandidate = false;
			modalReference.result
				.then(data => {
					this.performJobRequisitionAction(action, data);
				})
				.catch(() => {});
		}
	}

	checkIfCanAssignRecruiter({ action }: { action: boolean }): void {
		this.orgStructureUnitsService.checkIfCanAssignRecruiter({ jobPostId: this.jobPost?._id }).subscribe({
			next: ({ can_assign_recruiter }: CanAssignRecruitersResponse) => {
				can_assign_recruiter
					? this.openJobRequestionWithAssignRecruiterModal({ action })
					: this.openJobRequestionDefaultModal({ action });
			},
		});
	}

	openJobRequestionWithAssignRecruiterModal({ action }: { action: boolean }): void {
		this.jobPostListService
			.openJobRequestionAssignRecruiterApprovalModal({
				orgStructureId: this.jobPost?.basic_details?.org_structure?._id,
				jobPostId: this.jobPost._id,
			})
			.subscribe(({ isSubmitted }) => {
				if (isSubmitted) {
					this.performJobRequisitionAction(action);
				}
			});
	}

	openJobRequestionDefaultModal({ action }: { action: boolean }): void {
		const modalReference = this.jobPostListService.openJobRequestionDefaultApprovalModal({
			modalTitle: this.modalConfigInput.labels.modalTitle,
		});
		modalReference.result
			.then(() => {
				this.performJobRequisitionAction(action);
			})
			.catch(() => {});
	}

	acceptOfferForJobSeeker(acceptOfferData: {
		pad_signature?: string;
		signature_image?: string;
		reason?: string;
	}): void {
		this.applicationDetailService
			.offerActionForSeeker({
				status: 1,
				offerId: this.offer?._id,
				...(acceptOfferData && { ...acceptOfferData }),
				candidateId: this.approver._id,
			})
			.subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.stage_name_approved_successfully', {
							stageName: capitalizeSentences(this.currentStageName),
						}),
						{
							classname: 'bg-success text-light',
						},
					);
					this.setupPageData(this.actionToken);
					this.firstTimeCandidateOfferActionTakenStatus = this.SHARED_ITEM_STATUS.ACCEPTED;
				},
				_ => {
					this.isActionButtonDisabled = false;
				},
			);
	}

	rejectOfferForJobSeeker(reason: any): void {
		this.applicationDetailService
			.offerActionForSeeker({
				status: 0,
				reason,
				offerId: this.offer?._id,
				candidateId: this.approver._id,
			})
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.stage_name_rejected_successfully', {
						stageName: capitalizeSentences(this.currentStageName),
					}),
					{
						classname: 'bg-success text-light',
					},
				);
				this.setupPageData(this.actionToken);
				this.firstTimeCandidateOfferActionTakenStatus = this.SHARED_ITEM_STATUS.REJECTED;
			});
	}
	performJobRequisitionAction(action: boolean, data: { comment: string } = { comment: '' }): void {
		const actionToPerform = action ? JOB_POST_ITEM_ACTIONS.APPROVE_JOB : JOB_POST_ITEM_ACTIONS.REJECT_JOB;
		const bodyInfo: { approverId: string; reason?: string } = {
			approverId: this.approver._id,
		};
		if (!action && data.comment) {
			bodyInfo.reason = data.comment;
		}
		this.jobPostListService.performAction(this.jobPost._id, actionToPerform, bodyInfo).subscribe(() => {
			this.toastService.show(this.translateService.instant('man_power_plan.success'), {
				classname: 'bg-success text-light',
			});
			this.showPublicAction = false;
			this.automaticallyNavigateToDefaultUserPage();
		});
	}

	openRejectModal(): void {
		const modalReference = this.modalService.open(ReasonInputModalComponent);
		modalReference.componentInstance.enableNotifyCandidate = false;
		modalReference.componentInstance.config = this.modalConfigInput;
		modalReference.result.then(
			data => {
				this.isActionButtonDisabled = true;
				this.rejectOfferForJobSeeker(data?.comment);
			},
			() => {
				this.isActionButtonDisabled = false;
			},
		);
	}

	openAdminAccessRequestModal({ action }: { action: boolean }): void {
		const modalReference = this.modalService.open(UpdateAccessRequestStatusModalComponent);
		modalReference.componentInstance.adminAccessRequest = this.adminAccessRequest;
		modalReference.componentInstance.status = action ? AccessRequestStatus.ACCEPTED : AccessRequestStatus.REJECTED;
		modalReference.result.then(
			() => {
				this.setupPageData(this.actionToken);
				this.firstTimeCandidateOfferActionTakenStatus = action
					? this.SHARED_ITEM_STATUS.ACCEPTED
					: this.SHARED_ITEM_STATUS.REJECTED;
			},
			() => {
				this.isActionButtonDisabled = false;
			},
		);
	}

	getCurrentStageName(): string {
		return this.offer?.stage
			? this.applicationDetailService.getCurrentStageName(this.jobPost?.stages_clone, this.offer.stage)
			: this.translateService.instant('job_seeker.offer');
	}

	openAcceptOfferModal(offerId: string): void {
		this.isActionButtonDisabled = true;
		const { selected_joining_dates, allowed_joining_days } = this.application?.current_stage?.stage || {};

		this.offerRequisitionService
			.openAcceptOfferModal({
				offerId,
				queryParams: `signature=true&joining_date=true&approverId=${this.approver._id}`,
				isApproveReasonRequired: this.isApproveReasonRequired,
				stageName: this.currentStageName,
				selectedJoiningDates: selected_joining_dates,
				allowedJoiningDays: allowed_joining_days,
			})
			.subscribe({
				next: modal => {
					modal.result.then(
						result => {
							this.isActionButtonDisabled = true;
							if (result) {
								this.acceptOfferForJobSeeker(result);
							}
						},
						() => {
							this.isActionButtonDisabled = false;
						},
					);
				},
				error: () => {
					this.isActionButtonDisabled = false;
				},
			});
	}
	openActionModal(actionType: string, action: boolean): void {
		this.initActionModal(actionType, action);
		switch (actionType) {
			case this.PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
				this.openProfileActionModal(action).subscribe(() => {});
				break;
			case this.PUBLIC_PAGE_ACTIONS.APPROVER_OFFER_ACTION:
				this.openOfferActionModal({ offerId: this.offer._id, action });
				break;
			case this.PUBLIC_PAGE_ACTIONS.JOB_REQUISITION_ACTION:
				this.openJobRequisitionActionModal(action);
				break;
			case this.PUBLIC_PAGE_ACTIONS.CANDIDATE_OFFER_ACTION:
				if (action) {
					this.openAcceptOfferModal(this.offer._id);
				} else {
					this.openRejectModal();
				}
				break;
			case this.PUBLIC_PAGE_ACTIONS.ADMIN_ACCESS_REQUEST:
				this.openAdminAccessRequestModal({ action });
				break;
		}
	}

	doActionOnInvitation({ action, reason = '' }: { action: number; reason?: string }): void {
		this.applicationDetailService
			.doActionOnSiteSignatureInvitation({
				body: {
					action,
					reason,
					public_action_id: this.actionToken,
				},
			})
			.subscribe(
				() => {
					this.showSuccessToastMessage({
						message: `talent_acquisition.invitation_${
							action === OFFER_INVITATION_STATUS.ACCEPTED ? 'accepted' : 'rejected'
						}_successfully`,
					});
					this.showPublicAction = false;
					this.automaticallyNavigateToDefaultUserPage();
				},
				() => {
					this.offer = { ...this.offer };
				},
			);
	}

	showSuccessToastMessage({ message }: { message: string }): void {
		this.toastService.show(this.translateService.instant(message), {
			classname: 'bg-success text-light',
		});
	}

	viewProfileAndTakeAction(): void {
		this.router.navigate([`/jobs/jobseeker/${this.jobSeeker?._id}`], {
			queryParams: {
				application: this.application?._id,
				action: this.actionToken,
			},
		});
	}

	navigateToLandingPage(): void {
		this.destroyNavigationTimeout();
		this.router.navigate(['/']);
	}

	destroyNavigationTimeout(): void {
		if (this.timeoutNavigation) {
			clearTimeout(this.timeoutNavigation);
		}
	}

	ngOnDestroy(): void {
		this.destroyNavigationTimeout();
	}

	updateEducationInformation({ education_information }: { education_information: EducationInformation }): void {
		this.isLoading = true;
		this.profileService
			.updateEducationInformation({
				candidate_id: this.approver._id,
				education_information,
			})
			.subscribe({
				next: () => {
					this.isLoading = false;
					this.showPublicAction = false;
					this.toastService.showToastMessage({ message: 'fields_list.education_update_success' });
					this.automaticallyNavigateToDefaultUserPage();
				},
				error: () => {
					this.isLoading = false;
				},
			});
	}
}
