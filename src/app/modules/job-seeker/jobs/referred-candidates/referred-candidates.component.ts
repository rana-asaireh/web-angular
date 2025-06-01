import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { ReferCandidateFieldService } from '@shared/services/refer-candidate-field.service';
import { referredCandidatesSchema } from '@v2/search/schemas/referred-candidates-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FormGroup } from '@angular/forms';
import { scrollTo } from '@shared/utilities/scroll-to';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { STAGE_ORDER } from '@shared/constants/stages';
import { ElasticResponse } from '@shared/models/elastic.model';
import { ReferredCandidateSource } from '@shared/models/referred-candidate';

@Component({
	selector: 'hyr-referred-candidates',
	templateUrl: './referred-candidates.component.html',
	styleUrls: ['./referred-candidates.component.scss'],
})
export class ReferredCandidatesComponent implements OnInit {
	websiteSettings!: WebsiteSettings;
	referredCandidates: any[] = [];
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
	isfilterSectionCollapsed = false;
	isCurrentUserLoggedIn = false;
	canShowFilterForNonLoggedInUser = false;
	canShowFilterForloggedInUser = false;
	listOfCustomizedFilters: any[] = [];
	searchInputAndSchemaBuilderFormGroup = new FormGroup({});

	constructor(
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		private referCandidateFieldService: ReferCandidateFieldService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isCurrentUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.canShowFilterForNonLoggedInUser = !this.isCurrentUserLoggedIn;
		this.canShowFilterForloggedInUser = this.isCurrentUserLoggedIn;
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get('term') || '';
			this.loadReferredCandidates();
		});
	}

	loadReferredCandidates(params = []): void {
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

				this.searchData = data;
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
}
