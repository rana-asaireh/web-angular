import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { STAGE_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { StageAction } from '@shared/models/stages.model';
import { HiringManagerEvaluationResultsComponent } from './hiring-manager-evaluation-results/hiring-manager-evaluation-results.component';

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

	constructor(
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		// check if current stage contain profile approval action to show action buttons
		this.isActionButtonsShown = this.application?.current_stage?.actions?.some((currentStage: StageAction) => {
			return currentStage.name === STAGE_ACTIONS.PROFILE_APPROVAL;
		});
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

	getHiringManagerName(): string {
		const fullNamePipe = new FullNamePipe();
		if (this.application && this.application.by) {
			if (this.application.by[1]) {
				// if this exists then it's the hiring manager who performed the action on the profile, use it directly
				return fullNamePipe.transform(this.application.by[1]);
			} else if (this.application.by.length !== this.application.shared.length) {
				// in this case, this.application.by[0] is the hiring manager who performed the action on the profile
				return fullNamePipe.transform(this.application.by[0]);
			}
		}
		return '';
	}

	viewEvaluationResults(): void {
		this.modalService.open(HiringManagerEvaluationResultsComponent, { centered: true });
	}
}
