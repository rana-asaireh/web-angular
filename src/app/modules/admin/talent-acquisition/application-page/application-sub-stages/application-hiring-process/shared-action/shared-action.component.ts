import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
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

	constructor(
		private fullNamePipe: FullNamePipe,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {}
	getHiringManagerString(jobPost: JobPostGETModel): string {
		return jobPost.basic_details.hiring_managers
			.map(hiringManager => this.fullNamePipe.transform(hiringManager.admins[0] as any))
			.join(', ');
	}

	isCurrentUserAHiringManagerAtThisJobPost(): boolean {
		return (
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
			!!this.jobPost.basic_details.hiring_managers.find(
				hiringManager => hiringManager.admins[0]._id === this.currentUserService.getUserData().user._id,
			)
		);
	}

	acceptProfile(): void {
		this.talentAcquisitionService.acceptApplicant(this.application._id).subscribe(() => {
			this.refreshApplicant.emit({});
			this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}
	rejectProfile(): void {
		this.talentAcquisitionService.rejectApplicant(this.application._id).subscribe(() => {
			this.refreshApplicant.emit({});
			this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}
}
