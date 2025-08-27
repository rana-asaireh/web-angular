import { Injectable } from '@angular/core';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { map, Observable } from 'rxjs';
import { CurrentUserService } from '../current-user/current-user.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { JobSeekerJobsService } from '@modules/job-seeker/jobs/job-seeker-jobs.service';
import { JobPost, JobPostsResponse } from '@shared/models/dynamic-input-options.model';
import { ElasticResponse, Hit } from '@shared/models/elastic.model';

@Injectable({
	providedIn: 'root',
})
export class DynamicInputOptionsService {
	currentLanguage = '';

	constructor(
		private stageTemplateService: StagesBuilderService,
		private currentUserService: CurrentUserService,
		private getFieldTranslationsPipe: getFieldTranslationPipe,
		private jobSeekerJobsService: JobSeekerJobsService,
	) {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	loadStageTemplates({ term }: { term: string }): Observable<StageTemplateList> {
		return this.stageTemplateService.getTemplates({ query: term });
	}

	loadStageTemplateById({ id }: { id: string }): Observable<StageTemplate> {
		return this.stageTemplateService.getTemplateById(id).pipe(
			map(template => {
				template.name = this.getFieldTranslationsPipe.transform(template);
				return template;
			}),
		);
	}

	loadJobPostById({ id }: { id: string }): Observable<JobPost> {
		return this.jobSeekerJobsService.getJobDetails(id).pipe(
			map(job => {
				job.name = `(#${job.job_post_number}) ${job.basic_details?.title}`;
				return job;
			}),
		);
	}

	loadJobPosts({ term }: { term: string }): Observable<JobPostsResponse> {
		return this.jobSeekerJobsService.getPublicJobsList({ term }).pipe(
			map((data: ElasticResponse) => {
				const options = data?.hits?.hits?.map((job: Hit) => ({
					_id: job._id,
					name: `(#${job._source.job_post_number}) ${job._source.basic_details?.title}`,
				}));
				return { ...data, docs: options };
			}),
		);
	}
}
