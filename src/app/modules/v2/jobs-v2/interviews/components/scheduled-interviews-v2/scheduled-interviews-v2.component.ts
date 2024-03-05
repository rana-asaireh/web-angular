import { Component, OnInit } from '@angular/core';
import { InterviewGETModelPaginated } from '@shared/models/interview.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';

import { jobsInterviewsSchema } from '@v2/search/schemas/jobs-interviews-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { FormGroup } from '@angular/forms';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { apiPaths } from '@shared/api-paths';
import { downloadFile } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-scheduled-interviews-v2',
	templateUrl: './scheduled-interviews-v2.component.html',
	styleUrls: ['./scheduled-interviews-v2.component.scss'],
})
export class ScheduledInterviewsV2Component implements OnInit {
	interviewList!: InterviewGETModelPaginated;
	noResultsFound = false;
	evaluationFormLayoutContent = '';
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	jobsInterviewsSchema = [...jobsInterviewsSchema];
	websiteSettings!: WebsiteSettings;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.jobsInterviewsSchema = [...jobsInterviewsSchema];
			this.loadInterviews();
		});
		this.getActiveLayout();
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSetting: WebsiteSettings) => {
			this.websiteSettings = websiteSetting;
		});
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	loadInterviews(): void {
		const params = { ...this.route.snapshot.queryParams };
		delete params?.page;
		if (params.term === '') {
			delete params?.term;
		}
		this.talentAcquisitionService
			.getInterviews({
				...params,
				page: this.paginationService.pagination.page,
				approved: true,
				active_interview: 'active',
				data_query_filled: !!Object.keys(params)?.length,
			})
			.subscribe((data: any) => {
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.interviewList = this.filtersV2Service.formatElasticHits(data.hits);
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.paginationService.pagination.pageSize,
				);
				this.noResultsFound = !data?.hits?.hits?.length;
			});
	}

	evaluationFormActionSubmitted(): void {
		this.loadInterviews();
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		scrollTo();
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.loadInterviews();
		}
	}

	exportExcel(): void {
		this.talentAcquisitionService
			.exportExcelInterview(
				objectWithoutNullableDataV2({
					...this.route.snapshot.queryParams,
					approved: true,
					active_interview: 'active',
					page: undefined,
				}),
			)
			.subscribe((file: { file_key: string }) => {
				downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(file.file_key)));
			});
	}
}
