import { Component, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { JobsService } from '../services/jobs.service';
import { STAGE_FIXED_NAMES } from '@shared/constants';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-my-jobs',
	templateUrl: './my-jobs.component.html',
	styleUrls: ['./my-jobs.component.scss'],
})
export class MyJobsComponent implements OnInit {
	constructor(
		private jobsService: JobsService,
		private userService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	myJobsList: Applicant[] = [];
	stages: Stage[] = [];

	ngOnInit(): void {
		this.loadMyJobs();
		this.loadStages();
	}

	loadMyJobs(): void {
		this.jobsService.getMyJobs(this.userService.getUserData().user._id).subscribe(data => {
			this.myJobsList = data;
		});
	}

	loadStages(): void {
		this.talentAcquisitionService.getStagesList('', false).subscribe(data => {
			data.splice(data.length - 1, 1); // hide junk
			this.stages = data.filter(stage => {
				return stage.fixed_name !== STAGE_FIXED_NAMES.JUNK;
			});
		});
	}
}
