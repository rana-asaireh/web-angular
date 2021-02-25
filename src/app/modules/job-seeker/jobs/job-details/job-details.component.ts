import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-job-details',
	templateUrl: './job-details.component.html',
	styleUrls: ['./job-details.component.scss'],
})
export class JobDetailsComponent implements OnInit {
	constructor(private activatedRoute: ActivatedRoute, private jobSeekerJobsService: JobSeekerJobsService) {}

	mainInfoList: any[] = [];
	jobId: string | null = '';
	jobDetails = { basic_details: {}, extra_details: {} };
	apiPaths = apiPaths;
	type = '';
	iconUrl = '';

	ngOnInit(): void {
		this.getJobDetails();
	}

	getJobDetails(): any {
		this.jobSeekerJobsService.getJobDetails(this.activatedRoute.snapshot.paramMap.get('id')).subscribe(
			(data: any) => {
				this.jobDetails = data;

				if (data.extra_details) {
					// generate main job info details
					[
						'sector',
						'functional_area',
						'experience_level',
						'years_of_experience',
						'monthly_salary_range',
						'minimum_education',
						'languages',
						'gender',
						'job_type',
						'joining_date',
						'driving_license',
						'marital_status',
					].forEach(value => {
						this.jobSeekerJobsService.generateMainInfoData(value, data.extra_details, data.preferable);
					});

					this.getMainInfoList();
				}
			},
			() => {},
		);
	}

	getMainInfoList(): void {
		this.jobSeekerJobsService.getMainInfoList().then((data: any) => {
			this.mainInfoList = data;
		});
	}
}
