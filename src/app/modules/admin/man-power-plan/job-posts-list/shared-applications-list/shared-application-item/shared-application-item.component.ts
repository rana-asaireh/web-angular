import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { STAGE_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { StageAction } from '@shared/models/stages.model';
import { HiringManagerEvaluationResultsComponent } from './hiring-manager-evaluation-results/hiring-manager-evaluation-results.component';
import { Observable } from 'rxjs';
import { InterviewGETModel, InterviewGETModelPaginated } from '@shared/models/interview.model';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { TranslateService } from '@ngx-translate/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-shared-application-item',
	templateUrl: './shared-application-item.component.html',
	styleUrls: ['./shared-application-item.component.scss'],
})
export class SharedApplicationItemComponent implements OnInit {
	@Input() application: Applicant | null = null;
	@Output() applicationUpdated = new EventEmitter<any>();
	@ViewChild('reasonModal') reasonModal: any;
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
	evaluationResults: EvaluationResult[] = [];
	shared: any[] = [];
	currentLang = '';
	adminWhoShared = '';
	actionSubmitted = false;

	constructor(
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		// check if current stage contain profile approval action to show action buttons
		this.isActionButtonsShown = this.application?.current_stage?.actions?.some(
			(currentStageAction: StageAction) => {
				return currentStageAction.name === STAGE_ACTIONS.PROFILE_APPROVAL;
			},
		);
		this.getActiveInterview(this.application?._id).subscribe(data => {
			if (data.docs.length) {
				this.activeInterview = data.docs[0];
				this.loadEvaluationResults(this.activeInterview._id);
			}
		});
		this.getSharedWithHiringManagerArray();
		this.currentLang = this.translateService.currentLang || this.translateService.defaultLang;
	}

	getSharedWithHiringManagerArray(): void {
		if (this.application) {
			// get the items that are in the current stage
			this.shared = this.application.shared.filter(sharedItem => {
				return sharedItem.stage === this.application?.current_stage.stage;
			});
			if (this.shared.length && this.shared.length === 2) {
				// if shared has 2 items show the second one => the second one has the hiring manager's action
				this.shared.shift();
			} else if (!this.shared.length) {
				this.shared = [];
				const firstSharedStageArray: any[] = [];
				const secondSharedStageArray: any[] = [];
				const firstSharedStageId = this.application.shared[0].stage;
				this.application.shared.forEach(sharedItem => {
					if (sharedItem.stage === firstSharedStageId) {
						firstSharedStageArray.push(sharedItem);
					} else {
						secondSharedStageArray.push(sharedItem);
					}
				});
				if (firstSharedStageArray.length) {
					if (firstSharedStageArray.some(sharedItem => sharedItem.hasOwnProperty('accepted'))) {
						// if we have an action from the hiring manager show the action
						this.shared.push(firstSharedStageArray[1]);
					} else {
						this.shared.push(firstSharedStageArray[0]);
					}
				}
				if (secondSharedStageArray.length) {
					if (secondSharedStageArray.some(sharedItem => sharedItem.hasOwnProperty('accepted'))) {
						// if we have an action from the hiring manager show the action
						this.shared.push(secondSharedStageArray[1]);
					} else {
						this.shared.push(secondSharedStageArray[0]);
					}
				}
			}
			this.actionSubmitted = this.shared.some(sharedItem => sharedItem.hasOwnProperty('accepted'));
		}
	}

	getHiringManagerName(hiringMgrId: string): string {
		const fullNamePipe = new FullNamePipe();
		return fullNamePipe.transform(this.application?.by?.find(admin => admin._id === hiringMgrId));
	}

	openAcceptRejectModal(accept: boolean): void {
		if (accept) {
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.accept_profile';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.comment';
		} else {
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_profile';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reason_for_rejection';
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

	modalConfirmed(event: any): void {
		this.closeModal();
		if (this.modalConfigInput.labels.modalTitle === 'talent_acquisition.accept_profile' && this.application) {
			// accept
			this.talentAcquisitionService.acceptApplicant(this.application._id, event).subscribe(() => {
				this.toastService.show('talent_acquisition.profile_accepted_successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.applicationUpdated.emit();
			});
		} else if (this.application) {
			// reject
			this.talentAcquisitionService.rejectApplicant(this.application._id, event).subscribe(() => {
				this.toastService.show('talent_acquisition.profile_rejected_successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.applicationUpdated.emit();
			});
		}
	}

	getActiveInterview(applicationId = ''): Observable<InterviewGETModelPaginated> {
		return this.talentAcquisitionService.getInterviews(
			[{ key: 'active_interview', value: 'active' }],
			applicationId,
		);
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
	}
}
