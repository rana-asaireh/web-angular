import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { JobSeekers } from '@shared/models/applicant';
import { ActivatedRoute, ParamMap, Params } from '@angular/router';
import { LIMIT_10 } from '@shared/constants/inputs';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { candidateSearchSchema } from '@v2/search/schemas/candidate-search-schema';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-candidate-search-v2',
	templateUrl: './candidate-search-v2.component.html',
	styleUrls: ['./candidate-search-v2.component.scss'],
})
export class CandidateSearchV2Component implements OnInit {
	candidates!: JobSeekers | undefined;
	searchData!: ElasticResponse;
	limit = LIMIT_10;
	candidateSearchSchema = [...candidateSearchSchema];
	withDynamicFilter = true;
	isEmployerSystem = false;
	employerUserAbilityToSearchJobSeekers = false;
	isLoading = false;
	folderId = '';
	isFolderView = false;
	isInitialLoad = true;
	canShowCandidateSearch = false;

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		public route: ActivatedRoute,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.checkIsFolderView();
		this.checkCanShowCandidateSearch();
		if (this.canShowCandidateSearch) {
			this.routeQueryParamMapSubscribe();
		}
	}

	checkIsFolderView(): void {
		this.isFolderView = this.route.snapshot.data.isFolderView;
		if (this.isFolderView) {
			this.getFolderId();
		} else {
			this.checkIsEmployerSystem();
			this.checkIsEmployerUserAbilityToSearchJobSeekers();
		}
	}

	getFolderId(): void {
		this.folderId = this.route.snapshot.paramMap.get('id') || '';
	}

	checkIsEmployerSystem(): void {
		this.isEmployerSystem = this.currentUserService.isEmployerSystem();
	}

	checkIsEmployerUserAbilityToSearchJobSeekers(): void {
		this.employerUserAbilityToSearchJobSeekers = this.currentUserService.hasPermission(
			ADMIN_ROLES.ABILITY_TO_SEARCH_JOB_SEEKERS,
		);
	}

	checkCanShowCandidateSearch(): void {
		this.canShowCandidateSearch =
			this.isFolderView || !this.isEmployerSystem || this.employerUserAbilityToSearchJobSeekers;
	}

	routeQueryParamMapSubscribe(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.limit = +(params.get('candidatesNumber') || LIMIT_10);
			this.loadCandidates();
		});
	}

	resetEventHandle(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.loadCandidates();
		}
	}

	generateParams(): Params {
		const queryParams = this.route.snapshot.queryParams;
		return {
			...queryParams,
			page: this.paginationService.pagination?.page,
			limit: this.limit,
			...(this.isFolderView && { folder: this.folderId }),
		};
	}

	loadCandidates(): void {
		this.isLoading = true;
		this.candidateSearchService
			.get({
				...this.generateParams(),
			})
			.subscribe(
				(data: ElasticResponse) => {
					this.searchData = data;
					this.filtersV2Service.allAggregations = data?.all_aggregations;
					if (
						this.isFolderView ||
						!this.isInitialLoad ||
						this.filtersV2Service.checkIsRouteHasQueryParams()
					) {
						this.candidates = this.filtersV2Service.formatElasticHits(data.hits);
						this.paginationService.setPagination(
							this.paginationService.pagination.page,
							data.hits.total.value,
							this.limit,
						);
					}
					if (this.isInitialLoad) {
						this.isInitialLoad = false;
					}
				},
				() => {},
				() => (this.isLoading = false),
			);
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}
}
