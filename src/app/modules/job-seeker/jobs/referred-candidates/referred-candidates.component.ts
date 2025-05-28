import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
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

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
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
			if (this.allJobTitles.length === 0) {
				this.fetchAllJobTitles();
			}
			this.loadReferredCandidates(this.paginationService.pagination.page);
		});
		this.getListOfExcludedAndIncludedFields();
	}

	fetchAllJobTitles(): void {
		this.talentAcquisitionService
			.getAllReferredCandidates({ page: 1, pageSize: 10000 })
			.subscribe(({ candidates }) => {
				this.allJobTitles = [...new Set(candidates.map(c => c.job_title))];
				this.searchSchema[0].filter_inputs[0].options = this.allJobTitles.map(title => ({
					_id: title,
					option: title,
					label: title,
				}));
			});
	}

	loadReferredCandidates(page: number): void {
		this.loading = true;
		this.params = {
			...this.activatedRoute.snapshot.queryParams,
			page,
		};
		this.talentAcquisitionService.getAllReferredCandidates(this.params).subscribe(
			({ candidates, total }) => {
				this.referredCandidates = candidates;
				this.totalDocs = total;

				// Format data for searchData
				this.searchData = {
					hits: {
						total: { value: total },
						hits: candidates.map(candidate => ({
							_id: candidate.candidate_id,
							_source: candidate,
						})),
					},
					aggregations: [] as Aggregations[],
					all_aggregations: [] as Aggregations[],
				};

				// Always use allJobTitles for filter options
				const jobTitleAggregation = {
					key: 'job_title',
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

				// Update the schema options
				this.searchSchema[0].filter_inputs[0].options = this.allJobTitles.map(title => ({
					_id: title,
					option: title,
					label: title,
				}));

				this.searchData.aggregations = [jobTitleAggregation];
				this.searchData.all_aggregations = [jobTitleAggregation];
				this.filtersV2Service.allAggregations = this.searchData.all_aggregations;

				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					total,
					this.paginationService.pagination.pageSize,
				);
				this.loading = false;
			},
			() => {
				this.loading = false;
				this.referredCandidates = [];
				this.totalDocs = 0;
			},
		);
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
		scrollTo();
	}

	reset(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.loadReferredCandidates(1);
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
