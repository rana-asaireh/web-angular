import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Stage } from '@shared/models/stage';

@Component({
	selector: 'hyr-application-page',
	templateUrl: './application-page.component.html',
	styleUrls: ['./application-page.component.scss'],
})
export class ApplicationPageComponent implements OnInit {
	applicationId = '';
	application!: Applicant;
	jobPost!: JobPostGETModel;
	jobSeeker!: JobSeeker;
	profile!: Profile;
	stages: Stage[] = [];
	constructor(private route: ActivatedRoute, private talentAcquisitionService: TalentAcquisitionService) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.applicationId = params.get('applicationId') || '';
			if (this.applicationId) {
				this.loadApplication();
			}
		});
	}

	getStages(jobId: string): void {
		this.talentAcquisitionService.getStagesList(jobId).subscribe((data: Stage[]) => {
			this.stages = data;
		});
	}

	loadApplication(): void {
		this.talentAcquisitionService.getApplicationById(this.applicationId).subscribe(data => {
			this.application = data;
			this.jobSeeker = data.jobseeker;
			this.profile = data.jobseeker as any;
			this.jobPost = data.job_post;
			this.getStages(data.job_post._id);
		});
	}

	// format hiring managers as string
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

	// format recruiters as string
	getRecruiterString(): string {
		const arr = [];
		if (this.jobPost.basic_details.recruiters) {
			const fullNamePipe = new FullNamePipe();
			for (const recruiter of this.jobPost.basic_details.recruiters) {
				const recruiterStr = fullNamePipe.transform(recruiter as any);
				arr.push(recruiterStr);
			}
			return arr.join(', ');
		}
		return '';
	}
}
