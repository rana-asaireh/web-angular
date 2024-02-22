import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, OnInit } from '@angular/core';
import { JobSeekers } from '@shared/models/applicant';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { LIMIT_10 } from '@shared/constants/inputs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { candidateSearchSchema } from '@v2/search/schemas/candidate-search-schema';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-candidate-search-v2',
	templateUrl: './candidate-search-v2.component.html',
	styleUrls: ['./candidate-search-v2.component.scss'],
})
export class CandidateSearchV2Component implements OnInit {
	searchQuery = { page: 1, term: '', lang: LANGUAGE.EN, limit: 10 };
	candidates!: JobSeekers | undefined;
	customParams = {};
	selectedCheckboxes: any = {};
	searchData!: ElasticResponse;
	numberOfCardsToShow = LIMIT_10;
	candidateSearchSchema = [...candidateSearchSchema];
	resetFlag = false;
	withDynamicFilter = true;
	// to handle the last checked back button to reload default data
	wasHaveData = false;
	isEmployerSystem = false;
	employerUserAbilityToSearchJobSeekers = false;
	isLoading = false;
	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		public route: ActivatedRoute,
		private router: Router,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.numberOfCardsToShow = +(params.get('candidatesNumber') || LIMIT_10);
			params.get('page') ? this.loadCandidates(true) : this.loadCandidates(false);
		});
		this.isEmployerSystem = this.currentUserService.isEmployerSystem();
		this.employerUserAbilityToSearchJobSeekers = this.currentUserService.hasPermission(
			ADMIN_ROLES.ABILITY_TO_SEARCH_JOB_SEEKERS,
		);
	}

	resetEventHandle(value: boolean): void {
		this.resetFlag = value;
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.loadCandidates(value);
		}
	}

	loadCandidates(listCandidates: boolean): any {
		this.isLoading = true;
		const activeCheckboxes = listCandidates ? this.route.snapshot.queryParams : {};
		this.searchQuery.page = this.paginationService.pagination?.page;
		Object.keys(this.searchQuery).forEach((prop: string) => {
			if (!activeCheckboxes[prop] && prop !== 'lang' && prop !== 'page') {
				delete this.searchQuery[prop];
			}
		});
		this.searchQuery = {
			...this.searchQuery,
			...activeCheckboxes,
			limit: this.numberOfCardsToShow,
			...this.customParams,
		};
		return this.candidateSearchService.get({ ...this.searchQuery, ...this.route.snapshot.queryParams }).subscribe(
			(data: ElasticResponse) => {
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;

				// to load data after reset or after back from last check
				if (this.router.url.includes('?') || this.wasHaveData) {
					listCandidates = true;
					this.wasHaveData = true;
				}
				if (listCandidates || this.resetFlag) {
					this.candidates = this.filtersV2Service.formatElasticHits(data.hits);
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						data.hits.total.value,
						this.numberOfCardsToShow,
					);
					this.resetFlag = false;
				}
			},
			() => {},
			() => (this.isLoading = false),
		);
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		scrollTo();
	}
}
