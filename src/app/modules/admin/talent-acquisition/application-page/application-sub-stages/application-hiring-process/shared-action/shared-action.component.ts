import { Component, Input, OnInit } from '@angular/core';
import { FIXED_ROLES } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-shared-action',
	templateUrl: './shared-action.component.html',
	styleUrls: ['./shared-action.component.scss'],
})
export class SharedActionComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;

	constructor(private fullNamePipe: FullNamePipe, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {}
	getHiringManagerString(jobPost: JobPostGETModel): string {
		return jobPost.basic_details.hiring_managers
			.map(hiringManager => this.fullNamePipe.transform(hiringManager.admins[0] as any))
			.join(',');
	}

	isCurrentUserHiringManager(): boolean {
		return this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key);
	}
}
