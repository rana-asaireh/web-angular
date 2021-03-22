import { MockDataService } from './../services/mock-data.service';
import { Profile } from '@shared/models/profile.model';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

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
			this.loadJobPost(data.job_post._id);
		});
	}

	loadJobPost(id: string): void {
		this.talentAcquisitionService.getJobPostById(id).subscribe(data => {
			this.jobPost = data;
		});
	}

	getHiringMgrString(): string {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const hiringMgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of hiringMgr.admins) {
				const hiringMgrStr = fullNamePipe.transform(admin as any);
				arr.push(hiringMgrStr);
			}
		}
		return arr.join(', ');
	}

	getRecruiterString(): string {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const recruiter of this.jobPost.basic_details.recruiters) {
			const recruiterStr = fullNamePipe.transform(recruiter as any);
			arr.push(recruiterStr);
		}
		return arr.join(', ');
	}
}
