import { MockDataService } from './../services/mock-data.service';
import { Profile } from '@shared/models/profile.model';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-application-page',
	templateUrl: './application-page.component.html',
	styleUrls: ['./application-page.component.scss'],
})
export class ApplicationPageComponent implements OnInit {
	fields: Profile | undefined;
	applicationId = '';
	application = {};
	jobPost!: JobPost;
	jobseeker = {};
	constructor(
		private mock: MockDataService,
		private route: ActivatedRoute,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.applicationId = params.get('applicationId') as string;
		});
		this.loadApplication();
		this.loadFields();
	}

	loadFields(): void {
		this.mock.getData().subscribe((result: any) => {
			this.fields = result;
		});
	}

	loadApplication(): void {
		this.talentAcquisitionService.getApplicationById(this.applicationId).subscribe(data => {
			this.application = data;
			this.jobseeker = data.jobseeker;
			console.log(this.jobseeker);
			// this.fields = this.jobseeker as Profile;
			this.loadJobPost(data.job_post._id);
		});
	}

	loadJobPost(id: string): void {
		this.talentAcquisitionService.getJobPostById(id).subscribe(data => {
			this.jobPost = data;
			console.log(this.jobPost);
		});
	}

	getHiringMgrString(): string {
		return '';
	}

	getRecruiterString(): string {
		return '';
	}
}
