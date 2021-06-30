import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { STAGE_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { StageAction } from '@shared/models/stages.model';
import { AcceptRejectProfileModalComponent } from './accept-reject-profile-modal/accept-reject-profile-modal.component';

@Component({
	selector: 'hyr-shared-application-item',
	templateUrl: './shared-application-item.component.html',
	styleUrls: ['./shared-application-item.component.scss'],
})
export class SharedApplicationItemComponent implements OnInit {
	@Input() application: Applicant | null = null;
	@Output() applicationUpdated = new EventEmitter<any>();
	isActionButtonsShown: boolean | undefined;

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		// check if current stage contain profile approval action to show action buttons
		this.isActionButtonsShown = this.application?.current_stage?.actions?.some((currentStage: StageAction) => {
			return currentStage.name === STAGE_ACTIONS.PROFILE_APPROVAL;
		});
	}

	acceptProfile(): void {
		const modalReference = this.modalService.open(ModalComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.header = this.translateService.instant(
			'talent_acquisition.accept_application_confirmation_popup_header',
		);

		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.accept_application_confirmation_popup_body',
		);

		modalReference.result.then(
			() => {
				this.openAcceptRejectModal('accept', 'talent_acquisition.accept_profile', 'talent_acquisition.comment');
			},
			() => {},
		);
	}

	rejectProfile(): void {
		const modalReference = this.modalService.open(ModalComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.header = this.translateService.instant(
			'talent_acquisition.reject_application_confirmation_popup_header',
		);

		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.reject_application_confirmation_popup_body',
		);

		modalReference.result.then(
			() => {
				this.openAcceptRejectModal(
					'reject',
					'talent_acquisition.reject_profile',
					'talent_acquisition.reason_for_rejection',
				);
			},
			() => {},
		);
	}

	openAcceptRejectModal(action: string, title: string, textAreaLabel: string): void {
		const modalReference = this.modalService.open(AcceptRejectProfileModalComponent);
		modalReference.componentInstance.title = title;
		modalReference.componentInstance.textAreaLabel = textAreaLabel;
		modalReference.result.then(
			comment => {
				if (action === 'accept' && this.application) {
					this.talentAcquisitionService.acceptApplicant(this.application._id, comment).subscribe(() => {
						this.toastService.show('talent_acquisition.profile_accepted_successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.applicationUpdated.emit();
					});
				} else if (this.application) {
					this.talentAcquisitionService.rejectApplicant(this.application._id, comment).subscribe(() => {
						this.toastService.show('talent_acquisition.profile_rejected_successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.applicationUpdated.emit();
					});
				}
			},
			() => {},
		);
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
}
