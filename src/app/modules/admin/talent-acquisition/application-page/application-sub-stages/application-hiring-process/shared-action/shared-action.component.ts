import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FIXED_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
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
	@ViewChild('reasonModal') reasonModal: any;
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
		private fullNamePipe: FullNamePipe,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private modalService: NgbModal,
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
				this.refreshApplicant.emit({});
				this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		} else if (this.application) {
			// reject
			this.talentAcquisitionService.rejectApplicant(this.application._id, event).subscribe(() => {
				this.refreshApplicant.emit({});
				this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		}
	}
}
