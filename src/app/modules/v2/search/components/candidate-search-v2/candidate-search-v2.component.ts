import { ElasticResponse } from '@shared/models/elastic.model';
import { Component, Input, OnInit } from '@angular/core';
import { BULK_SHORTLIST_PAGES_TYPE, BulkBodyModel, JobSeekers, SelectionAction } from '@shared/models/applicant';
import { ActivatedRoute, Data, ParamMap, Params, Router } from '@angular/router';
import { DEFAULT_LIST_LIMIT } from '@shared/constants/inputs';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { candidateSearchSchema } from '@v2/search/schemas/candidate-search-schema';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { BULK_ACTIONS } from '@shared/constants/stages';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-candidate-search-v2',
	templateUrl: './candidate-search-v2.component.html',
	styleUrls: ['./candidate-search-v2.component.scss'],
})
export class CandidateSearchV2Component implements OnInit {
	@Input() eligibleJobPost?: string;
	@Input() isInitialLoad = true;
	@Input() selectionActions: SelectionAction[] = [];
	@Input() showSelectAllPages = false;
	@Input() hideExportToExcel = false;
	candidates!: JobSeekers | undefined;
	searchData!: ElasticResponse;
	limit = DEFAULT_LIST_LIMIT;
	candidateSearchSchema = [...candidateSearchSchema];
	withDynamicFilter = true;
	isEmployerSystem = false;
	employerUserAbilityToSearchJobSeekers = false;
	isLoading = false;
	folderId = '';
	isFolderRelated = false;
	canShowCandidateSearch = false;
	isShowCandidatesByDefault = false;
	routeData: Data = {};
	bulkActions = {
		[BULK_ACTIONS.JOB_INVITE_CANDIDATES]: (body: BulkBodyModel) => this.openBulkInviteCandidates(body),
		[BULK_ACTIONS.INVITE_ELIGIBLE_CANDIDATES]: (body: BulkBodyModel) => this.inviteEligibleCandidate(body),
	};

	constructor(
		protected candidateSearchService: CandidateSearchService,
		public talentAcquisitionService: TalentAcquisitionService,
		private paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		public route: ActivatedRoute,
		public currentUserService: CurrentUserService,
		private router: Router,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getRouteData();
		this.checkIsFolderRelated();
		this.checkIsShowCandidatesByDefault();
		this.checkCanShowCandidateSearch();
	}

	getRouteData(): void {
		this.routeData = this.route.snapshot.data;
	}

	checkIsFolderRelated(): void {
		this.isFolderRelated = this.routeData.isFolderRelated;
		if (this.isFolderRelated) {
			this.getFolderId();
		}
	}

	checkIsShowCandidatesByDefault(): void {
		this.isShowCandidatesByDefault = this.routeData.isShowCandidatesByDefault;
		if (!this.isShowCandidatesByDefault) {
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
			this.isShowCandidatesByDefault || !this.isEmployerSystem || this.employerUserAbilityToSearchJobSeekers;
		if (this.canShowCandidateSearch) {
			this.routeQueryParamMapSubscribe();
		}
	}

	routeQueryParamMapSubscribe(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			if (this.isInitialLoad && !this.filtersV2Service.checkIsRouteHasQueryParams()) {
				this.setStatusQueryParamToActiveComplete();
			} else {
				const candidatesNumber = +(params.get('candidatesNumber') || DEFAULT_LIST_LIMIT);
				this.limit = this.filtersV2Service.validateCandidatesNumber(candidatesNumber);
				this.paginationService.pagination.page = +(params.get('page') || '1');
				this.loadCandidates();
			}
		});
	}

	setStatusQueryParamToActiveComplete(): void {
		this.router.navigate([], {
			queryParams: {
				status: 'active_complete',
			},
			queryParamsHandling: 'merge',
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
			...(this.isFolderRelated && { folder: this.folderId }),
			...(this.eligibleJobPost && { eligible_job_post: this.eligibleJobPost }),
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
						this.isShowCandidatesByDefault ||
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

	bulkActionClicked({
		action,
		canApplyCandidatesToJob,
		selectedApplicantsIds,
		allPagesSelected,
	}: BulkBodyModel): void {
		if (action) {
			this.bulkActions[action]({
				canApplyCandidatesToJob,
				selectedApplicantsIds,
				allPagesSelected,
			});
		}
	}
	openBulkInviteCandidates({
		canApplyCandidatesToJob,
		selectedApplicantsIds,
		allPagesSelected,
	}: BulkBodyModel): void {
		this.talentAcquisitionService.openBulkInviteCandidates({
			canApplyCandidatesToJob,
			selectedApplicantsIds: allPagesSelected
				? this.getNonSelectedSeekers({ selectedApplicantsIds })
				: selectedApplicantsIds,
			allPagesSelected,
			search_query: this.generateParams(),
			type: BULK_SHORTLIST_PAGES_TYPE.CANDIDATE_SEARCH,
		});
	}

	inviteEligibleCandidate({ selectedApplicantsIds, allPagesSelected }: BulkBodyModel): void {
		this.candidateSearchService
			.bulkInviteEligibleCandidates({
				params: {
					...this.generateParams(),
					eligible_job_post: this.eligibleJobPost || '',
					selected_applicants_ids: selectedApplicantsIds,
					all_pages_selected: allPagesSelected,
				},
			})
			.subscribe(() => {
				this.toastService.showToastMessage({
					message: this.translateService.instant('talent_acquisition.candidates_invited_successfully'),
				});
			});
	}

	getNonSelectedSeekers({ selectedApplicantsIds = [] }: { selectedApplicantsIds?: string[] }): string[] {
		return (
			this.candidates?.docs.map(candidate => candidate._id).filter(id => !selectedApplicantsIds?.includes(id)) ||
			[]
		);
	}
}
