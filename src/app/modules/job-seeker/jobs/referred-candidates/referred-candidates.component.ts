import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ReferCandidateFieldService } from '@shared/services/refer-candidate-field.service';
import { referredCandidatesSchema } from '@v2/search/schemas/referred-candidates-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FormGroup, FormControl } from '@angular/forms';
import { scrollTo } from '@shared/utilities/scroll-to';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { STAGE_ORDER } from '@shared/constants/stages';
import { ElasticResponse } from '@shared/models/elastic.model';
import { ReferredCandidate, ReferredCandidateSource } from '@shared/models/referred-candidate';
import { isMobileView } from '@shared/utilities/mobile-utils';
import { TechnicalSettingsService } from 'src/app/modules/technical-settings/services/technical-settings.service';
import { FIELD_CUSTOMIZATION_TYPES } from '@shared/constants/general';

@Component({
	selector: 'hyr-referred-candidates',
	templateUrl: './referred-candidates.component.html',
	styleUrls: ['./referred-candidates.component.scss'],
})
export class ReferredCandidatesComponent implements OnInit {
	websiteSettings!: WebsiteSettings;
	referredCandidates: ReferredCandidate[] = [];
	totalDocs = 0;
	params = {};
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	searchSchema = [...referredCandidatesSchema];
	searchInputValue = '';
	loading = true;
	STAGE_ORDER = STAGE_ORDER;
	statusClasses = {
		[STAGE_ORDER.SUCCESSFUL]: 'bg-success-100 text-success',
		[STAGE_ORDER.UNSUCCESSFUL]: 'bg-danger-100 text-danger',
		default: 'bg-warning-10 text-warning',
	};
	isfilterSectionCollapsed = true;
	isCurrentUserLoggedIn = false;
	canShowFilterForNonLoggedInUser = false;
	canShowFilterForloggedInUser = false;
	listOfCustomizedFilters?: { [key: string]: boolean };
	searchInputAndSchemaBuilderFormGroup = new FormGroup({ term: new FormControl('') });

	constructor(
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		private referCandidateFieldService: ReferCandidateFieldService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private technicalSettingsService: TechnicalSettingsService,
	) {}

	ngOnInit(): void {
		this.isfilterSectionCollapsed = isMobileView();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isCurrentUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.checkFilterViewPermissions();
		this.getListOfExcludedAndIncludedFields();

		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get('term') || '';
			this.loadReferredCandidates();
		});
	}

	checkFilterViewPermissions(): void {
		const canShowJobsFilterFromCandidateSide = !this.websiteSettings.hide_jobs_filter_from_candidate_side;
		this.canShowFilterForloggedInUser = canShowJobsFilterFromCandidateSide && this.isCurrentUserLoggedIn;
		this.canShowFilterForNonLoggedInUser = canShowJobsFilterFromCandidateSide && !this.isCurrentUserLoggedIn;
	}

	getListOfExcludedAndIncludedFields(): void {
		this.technicalSettingsService
			.getListOfIncludedAndExcludedFieldsTemplate({ type: FIELD_CUSTOMIZATION_TYPES['my-job'] })
			.subscribe((data: { [key: string]: boolean }) => {
				this.listOfCustomizedFilters = data;
			});
	}

	loadReferredCandidates(params = {}): void {
		this.loading = true;
		this.referCandidateFieldService
			.getAllReferredCandidates({
				page: this.paginationService.pagination.page,
				...params,
				...this.activatedRoute?.snapshot?.queryParams,
			})
			.subscribe(data => {
				if (!data?.hits?.hits) {
					this.loading = false;
					this.referredCandidates = [];
					this.totalDocs = 0;
					return;
				}

				// Assign aggregations for filter
				this.searchData = { ...data, aggregations: data.all_aggregations ?? [] };
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				const formattedHits = this.filtersV2Service.formatElasticHits(data.hits);
				this.referredCandidates = formattedHits.docs.map((doc: ReferredCandidateSource) => {
					const { jobseeker, job_post, current_stage, uploaded_by } = doc;
					const { job_seeker_sequential_id, profile_picture } = jobseeker || {};
					const { basic_details } = job_post || {};
					const { stage } = current_stage || {};
					return {
						ref_number: job_seeker_sequential_id ?? '',
						candidate_name: new FullNamePipe().transform(jobseeker || null) ?? '',
						profile_picture: profile_picture ?? '',
						job_title: basic_details?.title ?? '',
						application_status: stage?.name ?? '',
						order: stage?.order ?? 0,
						referred_date: uploaded_by?.at ?? '',
						current_status: stage?.name ?? '',
					};
				});

				// workaround: extract unique job titles and set as filter options
				const jobTitles = Array.from(new Set(this.referredCandidates.map(c => c.job_title).filter(Boolean)));
				const jobTitleInput = this.searchSchema[0].filter_inputs.find(input => input.key === 'job_title');
				if (jobTitleInput) {
					jobTitleInput.options = jobTitles.map(title => ({
						_id: title,
						option: title,
						label: title,
					}));
				}

				this.totalDocs = data?.hits?.total?.value;
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.paginationService.pagination.pageSize,
				);

				if (this.activatedRoute?.snapshot?.queryParams?.scrollTop) {
					scrollTo();
					this.filtersV2Service.deleteQueryParamWithRemoveFromBrowserHistory('scrollTop');
				}
				this.loading = false;
			});
	}

	reset(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.loadReferredCandidates();
		}
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}

	getStatusClass(order: number): string {
		return this.statusClasses[order] || this.statusClasses.default;
	}
}
