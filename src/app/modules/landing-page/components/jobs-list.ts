import { JobSeekerJobsService } from '../../job-seeker/jobs/job-seeker-jobs.service';
import { JobPosts } from '@shared/models/job-post.model';
import { Injectable } from '@angular/core';

@Injectable()
export class JobsList {
	jobPosts: JobPosts = {
		docs: [],
		totalDocs: 0,
		totalPages: 0,
		limit: 0,
	};

	constructor(private jobSeekerJobsService: JobSeekerJobsService) {}

	generateTemplate(options: any): Promise<any> {
		console.log(options.componentsInputs.limit);
		const params = [
			{ name: 'sort', value: 'publishing_date:-1' },
			{ name: 'limit', value: options.componentsInputs.limit + '' },
		];
		let jobListTemplate = '';
		return new Promise(resolve => {
			this.jobSeekerJobsService.getJobsList(1, params).subscribe((data: any) => {
				this.jobPosts = data;
				data.docs.forEach((jobPost: any) => {
					jobListTemplate += `
                    <div class=" col-md-6 mb-md-0 mb-3">
                  <div class="light-shadow  mb-3  p-3 d-md-flex bg-white">
                    <div class="d-flex justify-content-center align-items-center border p-5 mr-2">
                      <span class="material-icons text-primary fs-40">domain</span>
                    </div>
                    <div>
                      <h4 class="text-truncate text-capitalize max-w-90 fs-19 mt-3 text-primary">
                        ${jobPost.basic_details.title}
                      </h4>
                      <div>
                        ${jobPost.extra_details?.job_city?.job_post}, ${jobPost.extra_details?.job_country?.job_post}
                      </div>
                      <div>${jobPost?.publishing_date}</div>
                      <div class="fs-12">
                        <hyr-button
                          type="button"
                          classes="btn-link p-0"
                          label="login.sign_up"
                          data-link="/auth/jobseeker/signup"
                        ></hyr-button>
                        Signup
                      </div>
                    </div>
                  </div>
                </div>
            `;
				});
				resolve(jobListTemplate);
			});
		});
	}
}
