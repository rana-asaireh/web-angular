import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { PROFILE_SHARE_STATUS } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';
import { AcceptProfileModalPayload } from '@shared/models/accept-profile-modal.model';
import { JobSeeker, sharedApplicant, sharedApplication } from '@shared/models/applicant';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { ToastService } from '@shared/services/toast/toast.service';

import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-shared-profile-header-v2',
	templateUrl: './shared-profile-header-v2.component.html',
	styleUrls: ['./shared-profile-header-v2.component.scss'],
})
export class SharedProfileHeaderV2Component implements OnInit {
	@Input() sharedApplication!: sharedApplicant;
	@Input() currentLang = LANGUAGE.EN;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() applicationUpdated = new EventEmitter();
	shared: sharedApplication[] = [];
	isActionButtonsShown = false;
	actionSubmitted = false;
	approverName = '';
	sharedProfileActionModal!: NgbModalRef;
	document = document;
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

	isApproveReasonRequired = false;
	sharedProfileAction = '';

	constructor(
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		public translateService: TranslateService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.isApproveReasonRequired = this.websiteSettings.acceptance_reason_required;
		// check if current stage contain profile approval action to show action buttons
		this.isActionButtonsShown =
			this.sharedApplication?.current_stage?.stage === this.sharedApplication.shared_status?.stage?._id;
		this.getSharedWithHiringManagerArray();
	}

	getSharedWithHiringManagerArray(): void {
		// TODO: enhancement of the recieved data in back and front
		if (this.sharedApplication) {
			// get the items that are in the current stage
			this.shared = this.sharedApplication?.shared.filter(sharedItem => {
				return sharedItem.stage === this.sharedApplication?.current_stage.stage;
			});
			if (this.shared.length === 2) {
				// if shared has 2 items show the second one => the second one has the hiring manager's action
				this.shared.shift();
			} else if (!this.shared.length) {
				this.shared = [];
				const sharedStageArrays: sharedApplication[][] = [[]];
				let index = 0;
				let currSharedStageId = this.sharedApplication?.shared[0].stage;
				this.sharedApplication?.shared.forEach(sharedItem => {
					if (sharedItem.stage === currSharedStageId) {
						sharedStageArrays[index].push(sharedItem);
					} else {
						currSharedStageId = sharedItem.stage;
						sharedStageArrays.push([]);
						index++;
						sharedStageArrays[index].push(sharedItem);
					}
				});
				sharedStageArrays.forEach(sharedStageArray => {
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
			if (
				this.sharedApplication?.shared_status?.accepted !== undefined &&
				this.sharedApplication?.shared_status?.by
			) {
				this.approverName = this.getHiringManagerName(this.sharedApplication?.shared_status?.by);
			}
			this.actionSubmitted = this.shared.some(sharedItem => sharedItem?.hasOwnProperty('accepted'));
		}
	}

	getHiringManagerName(hiringMgrId: string): string {
		const fullNamePipe = new FullNamePipe();
		return fullNamePipe.transform(this.sharedApplication?.by?.find(admin => admin._id === hiringMgrId));
	}

	openAcceptRejectModal(accept: boolean): void {
		this.sharedProfileAction = accept ? PROFILE_SHARE_STATUS.ACCEPTED : PROFILE_SHARE_STATUS.REJECTED;

		this.sharedProfileActionModal = this.modalService.open(
			accept ? AcceptProfileModalComponent : ReasonInputModalComponent,
		);
		const componentInstance = this.sharedProfileActionModal.componentInstance;
		if (accept) {
			this.modalConfigInput.validation.required = this.isApproveReasonRequired;
			componentInstance.enableCandidateSuggestedInterviewDates = true;
			componentInstance.isApproveReasonRequired = this.isApproveReasonRequired;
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
			componentInstance.config = this.modalConfigInput;
			this.sharedProfileActionModal.result.then((result: AcceptProfileModalPayload) => {
				this.modalConfirmed(result);
			});
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	setSharedProfileActionModalLoading({ isLoading }: { isLoading: boolean }) {
		this.sharedProfileActionModal.componentInstance.isLoading = isLoading;
	}

	openCandidateProfileForAccept(jobseeker: JobSeeker): void {
		this.router.navigate([`/admin/talent-acquisition/candidate-search/profile/${jobseeker._id}`], {
			queryParams: {
				application: this.sharedApplication?._id,
			},
		});
	}

	modalConfirmed(event: { comment: string; dates?: Date[]; timezone?: string }): void {
		this.setSharedProfileActionModalLoading({ isLoading: true });
		if (this.sharedProfileAction === PROFILE_SHARE_STATUS.ACCEPTED && this.sharedApplication) {
			// accept
			this.talentAcquisitionService
				.acceptApplicant({
					applicant: this.sharedApplication._id,
					reason: event.comment,
					dates: {
						dates: event.dates,
						timezone: event.timezone,
					},
					interviewType: (event as AcceptProfileModalPayload).interviewType,
				})
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_accepted_successfully', {
						classname: 'bg-success text-light',
					});
					this.applicationUpdated.emit();
					this.closeModal();
				})
				.add(() => this.setSharedProfileActionModalLoading({ isLoading: false }));
		} else if (this.sharedApplication) {
			// reject
			this.talentAcquisitionService
				.rejectApplicant(this.sharedApplication._id, event.comment)
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_rejected_successfully', {
						classname: 'bg-success text-light',
					});
					this.applicationUpdated.emit();
					this.closeModal();
				})
				.add(() => this.setSharedProfileActionModalLoading({ isLoading: false }));
		}
	}

	openReasonMessageModal(): void {
		const modalReference = this.modalService.open(ModalComponent, { size: 'md' });
		modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.reason_v2');
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.body = this.sharedApplication?.shared_status?.reason;
	}

	get isOnHoldApplication(): boolean {
		return this.talentAcquisitionService.isOnHoldApplication({ application: this.sharedApplication });
	}
}
