import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../admin/talent-acquisition/services/talent-acquisition.service';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { AcceptOfferModalComponent } from '@shared/components/accept-offer-modal/accept-offer-modal.component';
import { ApplicationDetailService } from '../../admin/talent-acquisition/application-page/application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { actionStatus, PublicAction } from '@shared/models/public-action-modal';
import { Applicant, InterviewSlotGET, JobSeeker } from '@shared/models/applicant';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobPostListService } from '../../admin/man-power-plan/job-posts-list/job-post-list.service';
import { JOB_POST_ITEM_ACTIONS } from '@shared/constants/jobs';
import { InterviewGETModel } from '@shared/models/interview.model';
import { DownloadProfileService } from '../../admin/talent-acquisition/services/download-profile.service';
import { Observable } from 'rxjs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
@Component({
	selector: 'hyr-quick-shared-approve',
	templateUrl: './quick-shared-approve.component.html',
	styleUrls: ['./quick-shared-approve.component.scss'],
})
export class QuickSharedApproveComponent implements OnInit {
	PUBLIC_PAGE_ACTIONS = {
		PROFILE_ACTION: 'profile-action',
		OFFER_ACTION: 'offer-action',
		JOB_REQUISITION_ACTION: 'job-requisition-action',
		INTERVIEW_ACTION: 'interview-action',
	};
	application!: Applicant;
	jobSeeker!: JobSeeker;
	offer!: HireOfferModel;
	jobPost!: JobPostGETModel;
	approver!: Admin | JobSeeker;
	interview!: InterviewGETModel;
	interviewSlot!: InterviewSlotGET;
	actionStatus!: actionStatus;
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
	websiteSettings!: WebsiteSettings;

	constructor(
		private jobPostListService: JobPostListService,
		private route: ActivatedRoute,
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private applicationDetailService: ApplicationDetailService,
		private translateService: TranslateService,
		private downloadProfileService: DownloadProfileService,
		private websiteSettingsService: WebsiteSettingsService,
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
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.websiteSettings = websiteSettings;
		});
	}

	setupPageData(id: string): void {
		this.applicationDetailService.getSharedActionDetails(id).subscribe((data: PublicAction) => {
			if (data) {
				if (data?.job_application) {
					this.application = data.job_application;
					this.jobSeeker = data?.job_application?.jobseeker;
					this.jobPost = data?.job_application?.job_post;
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
				}
				this.offer = data?.offer;
				this.approver = data?.approver;
				this.actionType = data?.action;
				this.showPublicAction = !!!data.action_status;
			}
		});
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
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.offer_approved_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				this.showPublicAction = false;
			});
	}

	rejectOffer(offerId: string, reason: string): void {
		this.applicationDetailService
			.offerActionForApprovers({
				status: 0,
				reason,
				offerId,
				approverId: this.approver._id,
			})
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.offer_rejected_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				this.showPublicAction = false;
			});
	}

	openProfileActionModal(action: boolean): Observable<void> {
		return new Observable<void>(subscribe => {
			let modalReference;
			if (action) {
				modalReference = this.modalService.open(AcceptProfileModalComponent);
			} else {
				modalReference = this.modalService.open(ReasonInputModalComponent);
			}
			modalReference.componentInstance.config = this.modalConfigInput;
			modalReference.componentInstance.enableNotifyCandidate = false;
			modalReference.result.then(
				(data: { comment: string; dates?: Date[]; timezone?: string }) => {
					if (action) {
						this.talentAcquisitionService
							.acceptApplicant(
								this.application._id,
								data.comment,
								{ dates: data.dates, timezone: data.timezone },
								this.approver._id,
							)
							.subscribe(() => {
								this.toastService.show(
									this.translateService.instant('talent_acquisition.profile_accepted_successfully'),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);
								this.showPublicAction = false;
								subscribe.next();
							});
					} else {
						this.talentAcquisitionService
							.rejectApplicant(this.application._id, data.comment, this.approver._id)
							.subscribe(() => {
								this.toastService.show(
									this.translateService.instant('talent_acquisition.profile_rejected_successfully'),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);
								this.showPublicAction = false;
								subscribe.next();
							});
					}
				},
				() => {},
			);
		});
	}

	openOfferActionModal(offerActionData: { offerId: string; action: boolean }): void {
		const query = `signature=true&approverId=${this.approver._id}`;
		if (offerActionData.action) {
			this.applicationDetailService
				.requiredApproveOfferFields({ offerId: offerActionData.offerId, query })
				.subscribe(data => {
					const modal = this.modalService.open(AcceptOfferModalComponent, { centered: true });
					modal.componentInstance.isSignatureRequired = data.signature;
					modal.componentInstance.isApproveReasonRequired = this.isApproveReasonRequired;
					modal.result.then(
						result => {
							if (result) {
								this.acceptOffer(offerActionData.offerId, result);
							}
						},
						() => {},
					);
				});
		} else {
			const modalReference = this.modalService.open(ReasonInputModalComponent);
			modalReference.componentInstance.config = this.modalConfigInput;
			modalReference.componentInstance.enableNotifyCandidate = false;
			modalReference.result.then(
				data => {
					this.rejectOffer(offerActionData.offerId, data.comment);
				},
				() => {},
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
			[this.PUBLIC_PAGE_ACTIONS.OFFER_ACTION]: {
				title: action ? 'talent_acquisition.accept_offer' : 'talent_acquisition.reject_offer',
				confirmButtonLabel: action ? 'talent_acquisition.acccept' : 'talent_acquisition.reject',
				commentRequired: !action,
			},
			[this.PUBLIC_PAGE_ACTIONS.JOB_REQUISITION_ACTION]: {
				title: action ? 'talent_acquisition.accept' : 'talent_acquisition.reject',
				confirmButtonLabel: action ? 'talent_acquisition.approve_the_job' : 'talent_acquisition.reject',
				commentRequired: !action,
			},
		};
		this.modalConfigInput.labels.modalTitle = actionModalInit[actionType].title;
		this.modalConfigInput.labels.textAreaLabel = textAreaLabel;
		this.modalConfigInput.validation.required = actionModalInit[actionType].commentRequired;
		this.modalConfigInput.labels.confirmButtonLabel = actionModalInit[actionType].confirmButtonLabel;
	}

	openJobRequisitionActionModal(action: boolean): void {
		if (action) {
			const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
			modalReference.componentInstance.header = this.translateService.instant(
				this.modalConfigInput.labels.modalTitle,
			);
			modalReference.componentInstance.body = this.translateService.instant(
				'talent_acquisition.approve_job_confirmation_msg',
			);
			modalReference.result
				.then(() => {
					this.performJobRequisitionAction(action);
				})
				.catch(() => {});
		} else {
			const modalReference = this.modalService.open(ReasonInputModalComponent);
			modalReference.componentInstance.config = this.modalConfigInput;
			modalReference.componentInstance.enableNotifyCandidate = false;
			modalReference.result
				.then(data => {
					this.performJobRequisitionAction(action, data);
				})
				.catch(() => {});
		}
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
				delay: TOAST_DEFAULT_DELAY,
			});
			this.showPublicAction = false;
		});
	}

	openActionModal(actionType: string, action: boolean): void {
		this.initActionModal(actionType, action);

		switch (actionType) {
			case this.PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
				this.openProfileActionModal(action).subscribe(() => {});
				break;
			case this.PUBLIC_PAGE_ACTIONS.OFFER_ACTION:
				this.openOfferActionModal({ offerId: this.offer._id, action });
				break;
			case this.PUBLIC_PAGE_ACTIONS.JOB_REQUISITION_ACTION:
				this.openJobRequisitionActionModal(action);
				break;
		}
	}

	viewProfileAndTakeAction(): void {
		this.downloadProfileService
			.viewProfileWithActions(this.jobSeeker)
			.subscribe((result: { modalReference: NgbModalRef; accept: boolean }) => {
				this.initActionModal(this.PUBLIC_PAGE_ACTIONS.PROFILE_ACTION, result.accept);
				this.openProfileActionModal(result.accept).subscribe(() => {
					result.modalReference.dismiss();
				});
			});
	}
}
