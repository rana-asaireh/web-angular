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
	jobDetails: any = {
		basic_details: {
			title: '',
		},
		extra_details: {
			job_country: {
				job_post: '',
			},
			job_city: {
				job_post: '',
			},
			job_description: '',
			job_requirements: '',
			benefits: [
				{
					icon: '',
				},
			],
		},
		publishing_date: '',
		closing_date: '',
		preferable: {
			skills: [],
		},
	};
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

				this.jobSeekerJobsService.resetMainInfoArray();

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
		this.mainInfoList = [];
		this.jobSeekerJobsService.getMainInfoList().then((data: any) => {
			this.mainInfoList = data;
		});
	}
}
