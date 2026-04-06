import { Component, OnInit } from '@angular/core';
import { InterviewGETModelPaginated, interviewType } from '@shared/models/interview.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { INTERVIEW_TYPES, JOB_POST_GENERAL } from '@shared/constants/general';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { jobsInterviewsSchema } from '@v2/search/schemas/jobs-interviews-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { downloadFile } from '@shared/utilities/download-file';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-interviews-v2',
	templateUrl: './interviews-v2.component.html',
	styleUrls: ['./interviews-v2.component.scss'],
})
export class InterviewsV2Component implements OnInit {
	interviewList!: InterviewGETModelPaginated;
	noResultsFound = false;
	evaluationFormLayoutContent = '';
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	jobsInterviewsSchema = [...jobsInterviewsSchema];
	websiteSettings!: WebsiteSettings;
	formGroup = new FormGroup({});
	applicationTypeInput?: DynamicInput;
	applicationType = '';
	interviewParams = {
		[INTERVIEW_TYPES.UPCOMING]: {
			status: INTERVIEW_TYPES.UPCOMING,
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
	searchInputValue = '';
	numberOfInterviews = 0;
	LANGUAGE = LANGUAGE;
	currentLanguage = '';
	constructor(
		public talentAcquisitionService: TalentAcquisitionService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage();
		if (this.talentAcquisitionService.isApplicationTypeFilterVisible) {
			this.applicationTypeInput = this.talentAcquisitionService.initializeApplicationTypeInput({
				value:
					this.route.snapshot.queryParams.type || this.talentAcquisitionService.getDefaultApplicationType(),
			});
		}
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.jobsInterviewsSchema = [...jobsInterviewsSchema];
			this.applicationType = params.get('type') || this.talentAcquisitionService.getDefaultApplicationType();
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
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	applicationTypeChanged({ value }: { value: string }): void {
		this.filtersV2Service.submitSearch({ key: 'type', value });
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
				type: this.applicationType,
				...params,
				page: this.paginationService.pagination.page,
				...this.interviewParams[this.route.snapshot.paramMap.get('interviewType') ?? INTERVIEW_TYPES.SCHEDULED],
				approved: true,
				active_interview: 'active',
			})
			.subscribe((data: any) => {
				this.searchData = data;
				this.numberOfInterviews = data?.hits?.total?.value || 0;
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

	get interviewTitleKey(): string {
		switch (this.interviewType) {
			case INTERVIEW_TYPES.UPCOMING:
				return 'talent_acquisition.upcoming_interviews';
			case INTERVIEW_TYPES.COMPLETED:
				return 'fields_list.completed_interviews';
			case INTERVIEW_TYPES.SCHEDULED:
			default:
				return 'talent_acquisition.scheduled_interviews';
		}
	}

	evaluationFormActionSubmitted(): void {
		this.loadInterviews();
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		scrollTo();
	}

	exportExcel(): void {
		this.talentAcquisitionService
			.exportExcelInterview(
				objectWithoutNullableDataV2({
					...this.route.snapshot.queryParams,
					...this.interviewParams[
						this.route.snapshot.paramMap.get('interviewType') ?? INTERVIEW_TYPES.SCHEDULED
					],
					approved: true,
					active_interview: 'active',
					page: undefined,
				}),
			)
			.subscribe((file: { file_key: string }) => {
				downloadFile({ fileKey: file.file_key });
			});
	}
}
