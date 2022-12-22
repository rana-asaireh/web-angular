import { Component, OnInit } from '@angular/core';
import { InterviewGETModelPaginated, interviewType } from '@shared/models/interview.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { ActivatedRoute } from '@angular/router';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { jobsInterviewsSchema } from '@v2/search/schemas/jobs-interviews-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FormGroup } from '@angular/forms';
import { INTERVIEW_TYPES } from '@shared/constants/general';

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
	jobsInterviewsSchema = jobsInterviewsSchema;
	websiteSettings!: WebsiteSettings;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter' };
	interviewParams = {
		[INTERVIEW_TYPES.UPCOMING]: {
			status: INTERVIEW_TYPES.SCHEDULED,
		},
		[INTERVIEW_TYPES.SCHEDULED]: {
			status: INTERVIEW_TYPES.SCHEDULED,
			sort: 'created_at',
		},
		[INTERVIEW_TYPES.COMPLETED]: {
			status: INTERVIEW_TYPES.COMPLETED,
		},
		[INTERVIEW_TYPES.CANCELLED]: {},
	};
	interviewType!: interviewType;
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private route: ActivatedRoute,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(_ => {
			this.loadInterviews();
		});
		this.route.paramMap.subscribe(param => {
			const interviewTypeParam = param.get('interviewType');
			if (interviewTypeParam && Object.values(INTERVIEW_TYPES).includes(interviewTypeParam)) {
				this.interviewType = interviewTypeParam as interviewType;

				this.loadInterviews();
			}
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

	loadInterviews(page: number = 1): void {
		this.talentAcquisitionService
			.getInterviews({
				...this.route.snapshot.queryParams,
				...this.interviewParams[this.route.snapshot.paramMap.get('interviewType') ?? INTERVIEW_TYPES.SCHEDULED],
				page,
				approved: true,
				active_interview: 'active',
			})
			.subscribe((data: any) => {
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.interviewList = this.filtersV2Service.formatElasticHits(data.hits);
				this.filtersV2Service.setPagination(
					this.filtersV2Service.pagination?.page,
					data?.hits?.total?.value,
					this.filtersV2Service.pagination.pageSize,
				);
				this.noResultsFound = !data?.hits?.hits?.length;
			});
	}

	evaluationFormSubmitted(): void {
		this.loadInterviews(this.filtersV2Service.pagination.page);
	}

	changePage(event: number): void {
		this.filtersV2Service.changePage(event);
		this.loadInterviews(this.filtersV2Service.pagination.page);
	}
	reset($event: FormGroup) {
		this.filtersV2Service.resetFilters($event);
	}
}
