import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FIXED_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { AcceptRejectProfileModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/shared-applications-list/shared-application-item/accept-reject-profile-modal/accept-reject-profile-modal.component';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-shared-action',
	templateUrl: './shared-action.component.html',
	styleUrls: ['./shared-action.component.scss'],
})
export class SharedActionComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();

	constructor(
		private fullNamePipe: FullNamePipe,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {}
	getHiringManagerString(jobPost: JobPostGETModel): string {
		const arr: string[] = [];
		jobPost.basic_details.hiring_managers.forEach(hiringManager =>
			hiringManager.admins.forEach(admin => arr.push(this.fullNamePipe.transform(admin as any))),
		);
		return arr.join(', ');
	}

	isCurrentUserAHiringManagerAtThisJobPost(): boolean {
		return (
			this.currentUserService.isSuperAdmin() ||
			(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
				!!this.jobPost.basic_details.hiring_managers.find(hiringManager =>
					hiringManager.admins.find(admin => admin._id === this.currentUserService.getUserData().user._id),
				))
		);
	}

	acceptProfile(): void {
		// const modalReference = this.modalService.open(ModalComponent, {
		// 	size: 'lg',
		// });
		// modalReference.componentInstance.header = this.translateService.instant(
		// 	'talent_acquisition.accept_application_confirmation_popup_header',
		// );

		// modalReference.componentInstance.body = this.translateService.instant(
		// 	'talent_acquisition.accept_application_confirmation_popup_body',
		// );

		// modalReference.result.then(
		// 	() => {
		this.openAcceptRejectModal('accept', 'talent_acquisition.accept_profile', 'talent_acquisition.comment');
		// },
		// () => {},
		// );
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
				if (action === 'accept') {
					this.talentAcquisitionService.acceptApplicant(this.application._id, comment).subscribe(() => {
						this.refreshApplicant.emit({});
						this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					});
				} else {
					this.talentAcquisitionService.rejectApplicant(this.application._id, comment).subscribe(() => {
						this.refreshApplicant.emit({});
						this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					});
				}
			},
			() => {},
		);
	}
}
