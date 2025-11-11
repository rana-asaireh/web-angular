import { Injectable } from '@angular/core';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { map, Observable } from 'rxjs';
import { CurrentUserService } from '../current-user/current-user.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { JobSeekerJobsService } from '@modules/job-seeker/jobs/job-seeker-jobs.service';
import { DropdownValueOptionsList } from '@shared/models/dynamic-input-options.model';
import { ElasticResponse, Hit } from '@shared/models/elastic.model';
import { SchemaConfig } from '@shared/models/dynamic-input.model';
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
		private route: ActivatedRoute,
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

	loadJobPosts({
		term,
		schemaConfig,
	}: {
		term: string;
		schemaConfig?: SchemaConfig;
	}): Observable<DropdownValueOptionsList> {
		const { job_post, ...queryParamsWithoutJobPost } = this.route.snapshot.queryParams;
		const payload = {
			...(schemaConfig?.useTitleInsteadOfTermInFilter ? { title: term } : { term }),
			...(schemaConfig?.includeQueryParamsInFilter ? { ...queryParamsWithoutJobPost } : {}),
			...(schemaConfig?.defultOptions ? schemaConfig.defultOptions : {}),
		};
		return this.jobSeekerJobsService.getPublicJobsList(payload).pipe(
			map((data: ElasticResponse) => ({
				docs: data?.hits?.hits?.map((job: Hit) => {
					const defaultTitle = job?._source?.basic_details?.title;
					return {
						_id: job._id,
						name: `(#${job._source.job_post_number}) ${
							job?._source?.translations?.[this.currentLanguage]?.title || defaultTitle
						}`,
					};
				}),
			})),
		);
	}
}
