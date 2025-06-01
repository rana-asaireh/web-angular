import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ReferredCandidate } from '@shared/models/job-post.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { Aggregations } from '@shared/models/elastic.model';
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
	params: { [param: string]: string | number | boolean } = {};
	searchInputValue = '';
	loading = true;
	withDynamicFilter = false;
	searchData!: ElasticResponse;
	searchSchema = [...referredCandidatesSchema];
	websiteSettings!: WebsiteSettings;
	listOfCustomizedFilters?: { [key: string]: boolean };
	allJobTitles: string[] = [];
	STAGE_ORDER = STAGE_ORDER;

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
			this.loadReferredCandidates({ page: this.paginationService.pagination.page });
		});
		this.getListOfExcludedAndIncludedFields();
	}

	loadReferredCandidates({ page }: { page: number }): void {
		this.loading = true;
		this.params = {
			...this.activatedRoute.snapshot.queryParams,
			page,
		};

		const isInitialLoad = this.allJobTitles.length === 0;
		const params = isInitialLoad ? { page: 1, pageSize: 10000 } : this.params;

		this.referCandidateFieldService.getAllReferredCandidates(params).subscribe(
			(data: ElasticResponse) => {
				if (!data?.hits?.hits) {
					this.loading = false;
					this.referredCandidates = [];
					this.totalDocs = 0;
					return;
				}

				const candidates = data.hits.hits.map(({ _source }) => {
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

				if (isInitialLoad) {
					this.initializeJobTitles({ candidates });
					if (page !== 1) {
						this.loadReferredCandidates({ page });
						return;
					}
				}
				const total = data.hits.total.value ?? 0;

				this.updateReferredCandidates({ candidates, total });
				this.updateSearchData({ candidates, total });
				this.loading = false;
			},
			() => {
				this.loading = false;
				this.referredCandidates = [];
				this.totalDocs = 0;
			},
		);
	}

	initializeJobTitles({ candidates }: { candidates: ReferredCandidate[] }): void {
		this.allJobTitles = [...new Set(candidates.map(c => c.job_title))];
		this.searchSchema[0].filter_inputs[0].options = this.allJobTitles.map(title => ({
			_id: title,
			option: title,
			label: title,
		}));
	}

	updateReferredCandidates({ candidates, total }: { candidates: ReferredCandidate[]; total: number }): void {
		this.referredCandidates = candidates;
		this.totalDocs = total;
	}

	updateSearchData({ candidates, total }: { candidates: ReferredCandidate[]; total: number }): void {
		this.searchData = {
			hits: {
				total: { value: total },
				hits: candidates.map(candidate => ({
					_id: candidate.ref_number,
					_source: candidate,
				})),
			},
			aggregations: [] as Aggregations[],
			all_aggregations: [] as Aggregations[],
		};

		const jobTitleAggregation = this.createJobTitleAggregation({ candidates });
		this.searchData.aggregations = [jobTitleAggregation];
		this.searchData.all_aggregations = [jobTitleAggregation];
		this.filtersV2Service.allAggregations = this.searchData.all_aggregations;

		this.paginationService.setPagination(
			this.paginationService.pagination?.page,
			total,
			this.paginationService.pagination.pageSize,
		);
	}

	createJobTitleAggregation({ candidates }: { candidates: ReferredCandidate[] }): Aggregations {
		return {
			buckets: this.allJobTitles.map(title => ({
				key: title,
				doc_count: candidates.filter(c => c.job_title === title).length,
				value: {
					buckets: [
						{
							key: title,
							doc_count: candidates.filter(c => c.job_title === title).length,
						},
					],
				},
			})),
		};
	}

	changePage({ page }: { page: number }): void {
		this.paginationService.changePage(page);
		scrollTo();
	}

	reset(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.loadReferredCandidates({ page: 1 });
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
