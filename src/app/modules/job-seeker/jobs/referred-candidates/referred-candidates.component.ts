import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ReferredCandidate } from '@shared/models/job-post.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { referredCandidatesSchema } from '@v2/search/schemas/referred-candidates-schema';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FIELD_CUSTOMIZATION_TYPES } from '@shared/constants/general';
import { TechnicalSettingsService } from '@modules/technical-settings/services/technical-settings.service';
import { STAGE_ORDER } from '@shared/constants/stages';
import { ReferCandidateFieldService } from '@shared/services/refer-candidate-field.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-referred-candidates',
	templateUrl: './referred-candidates.component.html',
	styleUrls: ['./referred-candidates.component.scss'],
})
export class ReferredCandidatesComponent implements OnInit {
	referredCandidates: ReferredCandidate[] = [];
	totalDocs = 0;
	params = [];
	searchInputValue = '';
	loading = true;
	withDynamicFilter = false;
	searchData!: ElasticResponse;
	searchSchema = [...referredCandidatesSchema];
	websiteSettings!: WebsiteSettings;
	listOfCustomizedFilters?: { [key: string]: boolean };
	STAGE_ORDER = STAGE_ORDER;
	statusClasses = {
		[STAGE_ORDER.SUCCESSFUL]: 'bg-success-100 text-success',
		[STAGE_ORDER.UNSUCCESSFUL]: 'bg-danger-100 text-danger',
		default: 'bg-warning-10 text-warning',
	};

	constructor(
		private referCandidateFieldService: ReferCandidateFieldService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private technicalSettingsService: TechnicalSettingsService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get('term') || '';
			this.loadReferredCandidates();
		});
		this.getListOfExcludedAndIncludedFields();
	}

	loadReferredCandidates(params = []): void {
		this.loading = true;
		this.referCandidateFieldService
			.getAllReferredCandidates({
				page: this.paginationService.pagination.page,
				...params,
				...this.activatedRoute?.snapshot?.queryParams,
			})
			.subscribe(
				(data: ElasticResponse) => {
					if (!data?.hits?.hits) {
						this.loading = false;
						this.referredCandidates = [];
						this.totalDocs = 0;
						return;
					}

					this.searchData = data;
					this.filtersV2Service.allAggregations = data?.all_aggregations;

					this.referredCandidates = data.hits.hits.map(({ _source }) => {
						const { jobseeker, job_post, current_stage, uploaded_by } = _source;
						const { job_seeker_sequential_id, profile_picture } = jobseeker || {};
						const { basic_details } = job_post || {};
						const { stage } = current_stage || {};

						return {
							ref_number: job_seeker_sequential_id ?? '',
							candidate_name: new FullNamePipe().transform(jobseeker) ?? '',
							profile_picture: profile_picture ?? '',
							job_title: basic_details?.title ?? '',
							application_status: stage?.name ?? '',
							order: stage?.order ?? 0,
							referred_date: uploaded_by?.at ?? '',
							current_status: stage?.name ?? '',
						};
					});

					this.totalDocs = data.hits.total.value ?? 0;
					this.paginationService.setPagination(
						this.paginationService.pagination?.page,
						this.totalDocs,
						this.paginationService.pagination.pageSize,
					);

					if (this.activatedRoute?.snapshot?.queryParams?.scrollTop) {
						scrollTo();
						this.filtersV2Service.deleteQueryParamWithRemoveFromBrowserHistory('scrollTop');
					}
					this.loading = false;
				},
				() => {
					this.loading = false;
					this.referredCandidates = [];
					this.totalDocs = 0;
				},
			);
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		scrollTo();
	}

	reset(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.loadReferredCandidates();
		}
	}

	getListOfExcludedAndIncludedFields(): void {
		this.technicalSettingsService
			.getListOfIncludedAndExcludedFieldsTemplate({ type: FIELD_CUSTOMIZATION_TYPES['my-job'] })
			.subscribe(data => {
				this.listOfCustomizedFilters = data;
			});
	}
}
