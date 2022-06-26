import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PUBLIC_PAGE_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../admin/talent-acquisition/services/talent-acquisition.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-quick-shared-approve',
	templateUrl: './quick-shared-approve.component.html',
	styleUrls: ['./quick-shared-approve.component.scss'],
})
export class QuickSharedApproveComponent implements OnInit {
	@ViewChild('reasonModal') reasonModal: any;
	applicationId = '';
	approverId = '';
	isApproveReasonRequired = false;
	application!: Applicant;
	candidateData = false;
	actionName = '';
	profileNeedAction = false;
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
	isProfileAction = true;
	constructor(
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
		private router: Router,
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
			this.actionName = params.action;
			this.setPageAction(params.action);
		});
		this.approverId = '' + this.router.url.split('/').pop()?.split('?')[0];
	}

	setPageAction(action: string): void {
		if (action === PUBLIC_PAGE_ACTIONS.PROFILE_ACTION) {
			this.isProfileAction = true;
			this.profileNeedAction = true;
			this.loadApplicationData(this.applicationId);
		}
	}

	loadApplicationData(id: string): void {
		this.talentAcquisitionService.getApplicantData(id).subscribe(data => {
			this.application = data;
			this.candidateData = true;
			this.checkIfSharedProfileNeedAction();
		});
	}

	checkIfSharedProfileNeedAction(): void {
		const applicationSharedLength = this.application?.shared?.length;
		if (this.application.shared[applicationSharedLength - 1].accepted) {
			this.profileNeedAction = false;
			const modal = this.modalService.open(ModalComponent);
			modal.componentInstance.body = this.translateService.instant(
				'talent_acquisition.your_feedback_already_submitted',
			);
			modal.result.then(
				() => {
					this.router.navigate(['/']);
				},
				() => {
					this.router.navigate(['/']);
				},
			);
		}
	}

	openModal(actionName: string, action: boolean): void {
		switch (actionName) {
			case PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
				this.openAcceptRejectModal(action);
				break;
		}
	}

	openAcceptRejectModal(accept: boolean): void {
		if (accept) {
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.accept_profile';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.comment';
			this.modalConfigInput.validation.required = this.isApproveReasonRequired;
		} else {
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_profile';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reason_for_rejection';
			this.modalConfigInput.validation.required = true;
		}
		const modalReference = this.modalService.open(this.reasonModal);
		modalReference.result.then(
			() => {},
			() => {},
		);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	modalConfirmed(actionName: string, event: any): void {
		switch (actionName) {
			case PUBLIC_PAGE_ACTIONS.PROFILE_ACTION:
				this.profileActionModalConfirmed(event);
				break;
		}
	}

	profileActionModalConfirmed(event: any): void {
		this.closeModal();
		if (this.modalConfigInput.labels.modalTitle === 'talent_acquisition.accept_profile' && this.applicationId) {
			// accept
			this.talentAcquisitionService.acceptApplicant(this.applicationId, event, this.approverId).subscribe(() => {
				this.toastService.show('talent_acquisition.profile_accepted_successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		} else if (this.applicationId) {
			// reject
			this.talentAcquisitionService.rejectApplicant(this.applicationId, event, this.approverId).subscribe(() => {
				this.toastService.show('talent_acquisition.profile_rejected_successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		}
	}
}
