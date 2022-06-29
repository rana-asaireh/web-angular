import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../admin/talent-acquisition/services/talent-acquisition.service';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';

@Component({
	selector: 'hyr-quick-shared-approve',
	templateUrl: './quick-shared-approve.component.html',
	styleUrls: ['./quick-shared-approve.component.scss'],
})
export class QuickSharedApproveComponent implements OnInit {
	PUBLIC_PAGE_ACTIONS = {
		PROFILE_ACTION: 'profile-action',
	};
	applicationId = '';
	approverId = '';
	isApproveReasonRequired = false;
	application!: Applicant;
	actionType!: '';
	actionRequired = false;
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
	userDetails: {
		candidateName: string;
		candidateEmail: string;
		candidatePhoneNumber: string;
		jobTitle: string;
		jobCode: string;
	} = { candidateName: '', candidateEmail: '', candidatePhoneNumber: '', jobTitle: '', jobCode: '' };
	userDetailsReady = false;

	constructor(
		private route: ActivatedRoute,
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.setVariablesFromRouter();
	}

	setVariablesFromRouter(): void {
		this.route.queryParams.subscribe(params => {
			this.applicationId = params.application;
			this.actionType = params.action;
			this.approverId = params.approver;
			this.setPageAction(params.action);
		});
	}

	setPageAction(action: string): void {
		switch (action) {
			case this.PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
				this.actionRequired = true;
				this.loadApplicationData(this.applicationId);
				break;
		}
	}

	setUpUserDetails(): void {
		this.userDetails.candidateName = this.application.jobseeker.full_name;
		this.userDetails.candidateEmail = this.application.jobseeker.email;
		this.userDetails.candidatePhoneNumber = this.application.jobseeker.mobile_number;
		this.userDetails.jobTitle = this.application.job_post.basic_details.title;
		this.userDetails.jobCode = this.application.job_post.job_code;
		this.actionRequired = !this.application.shared[this.application?.shared?.length - 1].hasOwnProperty('accepted');
		this.userDetailsReady = true;
	}

	loadApplicationData(id: string): void {
		this.talentAcquisitionService.getApplicantData(id).subscribe((data: Applicant) => {
			this.application = data;
			this.setUpUserDetails();
		});
	}

	openProfileActionModal(action: boolean): void {
		const modalReference = this.modalService.open(ReasonInputModalComponent);
		modalReference.componentInstance.config = this.modalConfigInput;
		modalReference.componentInstance.enableNotifyCandidate = false;
		modalReference.result.then(
			data => {
				if (action) {
					this.talentAcquisitionService
						.acceptApplicant(this.applicationId, data.omment, this.approverId)
						.subscribe(() => {
							this.toastService.show('talent_acquisition.profile_accepted_successfully', {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
						});
				} else {
					this.talentAcquisitionService
						.rejectApplicant(this.applicationId, data.omment, this.approverId)
						.subscribe(() => {
							this.toastService.show('talent_acquisition.profile_rejected_successfully', {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
						});
				}
			},
			() => {},
		);
	}

	initActionModal(actionType: string, action: boolean): void {
		const actionModalInit = {
			profileAction: {
				title: action ? 'talent_acquisition.accept_profile' : 'talent_acquisition.reject_profile',
				textAreaLabel: action ? 'talent_acquisition.comment' : 'talent_acquisition.reason_for_rejection',
				commentRequired: action ? false : true,
			},
		};
		switch (actionType) {
			case this.PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
				this.modalConfigInput.labels.modalTitle = actionModalInit.profileAction.title;
				this.modalConfigInput.labels.textAreaLabel = actionModalInit.profileAction.textAreaLabel;
				this.modalConfigInput.validation.required = actionModalInit.profileAction.commentRequired;
				this.openProfileActionModal(action);
				break;
		}
	}

	openActionModal(actionType: '', action: boolean): void {
		switch (actionType) {
			case this.PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
				this.initActionModal(actionType, action);

				break;
		}
	}
}
