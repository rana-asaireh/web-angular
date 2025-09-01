import { Injectable } from '@angular/core';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { map, Observable } from 'rxjs';
import { CurrentUserService } from '../current-user/current-user.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { JobSeekerJobsService } from '@modules/job-seeker/jobs/job-seeker-jobs.service';
import { DropdownValueOptionsList } from '@shared/models/dynamic-input-options.model';
import { ElasticResponse, Hit } from '@shared/models/elastic.model';
import { ActivatedRoute } from '@angular/router';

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
		private activatedRoute: ActivatedRoute,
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

	loadJobPostById({ id }: { id: string }): Observable<{ _id: string; name: string }> {
		return this.jobSeekerJobsService.getJobDetails(id).pipe(
			map(({ _id, basic_details, job_post_number }) => {
				const defaultTitle = basic_details?.title;
				return {
					_id,
					name: `(#${job_post_number}) ${
						basic_details?.translations?.[this.currentLanguage]?.title || defaultTitle
					}`,
				};
			}),
		);
	}

	loadJobPosts({ term }: { term: string }): Observable<DropdownValueOptionsList> {
		return this.jobSeekerJobsService.getPublicJobsList({ term, ...this.activatedRoute.snapshot.queryParams }).pipe(
			map((data: ElasticResponse) => {
				const options = data?.hits?.hits?.map((job: Hit) => {
					const defaultTitle = job?._source?.basic_details?.title;
					return {
						_id: job._id,
						name: `(#${job._source.job_post_number}) ${
							job?._source?.translations?.[this.currentLanguage]?.title || defaultTitle
						}`,
					};
				});
				return { docs: options };
			}),
		);
	}
}
