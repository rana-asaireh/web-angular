import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PUBLIC_PAGE_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../admin/talent-acquisition/services/talent-acquisition.service';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';

@Component({
	selector: 'hyr-quick-shared-approve',
	templateUrl: './quick-shared-approve.component.html',
	styleUrls: ['./quick-shared-approve.component.scss'],
})
export class QuickSharedApproveComponent implements OnInit {
	applicationId = '';
	approverId = '';
	isApproveReasonRequired = false;
	application!: Applicant;
	actionType!: PUBLIC_PAGE_ACTIONS;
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
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.translateService.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.setVariablesFromRouter();
		});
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
			case PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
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

	initActionModal(actionType: PUBLIC_PAGE_ACTIONS, action: boolean): void {
		switch (actionType) {
			case PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
				if (action) {
					this.modalConfigInput.labels.modalTitle = 'talent_acquisition.accept_profile';
					this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.comment';
					this.modalConfigInput.validation.required = this.isApproveReasonRequired;
					this.openProfileActionModal(action);
				} else {
					this.modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_profile';
					this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reason_for_rejection';
					this.modalConfigInput.validation.required = true;
					this.openProfileActionModal(action);
				}
				break;
		}
	}

	openActionModal(actionType: PUBLIC_PAGE_ACTIONS, action: boolean): void {
		switch (actionType) {
			case PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
				this.initActionModal(actionType, action);

				break;
		}
	}
}
