import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Component, Input, OnInit, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { JobSeekers, SelectionAction } from '@shared/models/applicant';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, DEFAULT_LIST_LIMIT } from '@shared/constants/inputs';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { TranslateService } from '@ngx-translate/core';
import { BULK_ACTIONS } from '@shared/constants/stages';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
@Component({
	selector: 'hyr-candidates-list-v2',
	templateUrl: './candidates-list-v2.component.html',
	styleUrls: ['./candidates-list-v2.component.scss'],
})
export class CandidatesListV2Component implements OnInit, OnChanges, OnDestroy {
	@Input() candidates!: JobSeekers | undefined;
	@Input() searchTitle = '';
	@Input() withDynamicFilter = true;
	@Input() searchData!: ElasticResponse;
	@Input() candidateSearchSchema: FiltersSchema[] = [];
	@Input() isLoading = false;
	@Input() folderId = '';
	@Input() selectionActions: SelectionAction[] = [];
	@Input() showSelectAllPages = false;
	@Input() hideExportToExcel = false;
	@Output() pageChanged = new EventEmitter();
	@Output() resetSearch = new EventEmitter();
	@Output() bulkActionSubmitted = new EventEmitter<{
		action: string;
		canApplyCandidatesToJob?: boolean;
		selectedApplicantsIds: string[];
		allPagesSelected: boolean;
	}>();
	isPageSelected = false;
	isAllPagesSelected = false;
	formGroup = new FormGroup({});
	numberOfSelectedCandidates = 0;
	allCandidatesIds: string[] = [];
	canApplyCandidateToJob = false;
	numberOfApplications: DynamicInput = {
		key: JOB_POST_GENERAL.SORT_APPLICATION_BY,
		label: 'talent_acquisition.number_of_candidates',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [
			{ _id: '10', option: '10' },
			{ _id: '25', option: '25' },
			{ _id: '50', option: '50' },
		],
		config: {
			hideTopLabel: false,
			classes: 'w-100',
			dropdownPosition: 'top',
			isSearchable: false,
		},
	};
	searchBarForm: FormGroup = new FormGroup({});
	websiteSettings!: WebsiteSettings;
	isCandidateSearch = false;
	numberOfSelectedCards = DEFAULT_LIST_LIMIT;
	searchInputValue = '';
	JOB_POST_GENERAL = JOB_POST_GENERAL;
	isConvertedMonthlySalaryShown = false;
	canExportToExcel = false;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private candidateSearchService: CandidateSearchService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private translateService: TranslateService,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const candidatesNumber = +(params.get('candidatesNumber') || DEFAULT_LIST_LIMIT);
			this.numberOfSelectedCards = this.filtersV2Service.validateCandidatesNumber(candidatesNumber);
			this.isConvertedMonthlySalaryShown = !!(
				params.get('expected_monthly_salary_from') ||
				params.get('expected_monthly_salary_to') ||
				params.get('last_month_salary_from') ||
				params.get('last_month_salary_to')
			);
			this.numberOfApplications.answer = [this.numberOfSelectedCards + ''];
			this.searchBarForm.patchValue({ sort_applicants_by: this.numberOfSelectedCards });
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
		});
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.canApplyCandidateToJob = this.websiteSettings.can_apply_candidate_to_job;
		if (!this.selectionActions?.length) {
			this.selectionActions = [this.generateBulkCandidateInvitationButton()];
		}
		this.isCandidateSearch = this.router.url.includes('candidate-search');
		this.canExportToExcel = this.candidateSearchService.hasCandidateSearchExportToExcelPermission();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.candidates?.currentValue) {
			this.resetSelectors();
			this.allCandidatesIds = this.getCandidatesIds();
			this.modalService.dismissAll();
		}
	}

	generateBulkCandidateInvitationButton(): SelectionAction {
		return {
			key: BULK_ACTIONS.JOB_INVITE_CANDIDATES,
			label: this.canApplyCandidateToJob
				? 'talent_acquisition.bulk_shortlist'
				: 'talent_acquisition.send_invite_to_selected',
			roles: [FIXED_ROLES.recruiter.key],
			permissions: [ADMIN_ROLES.JOB_APPLICATION_APPLY_APPLICANT],
		};
	}

	getCandidatesIds(): string[] {
		return this.candidates?.docs?.map(({ _id }) => _id) || [];
	}

	selectionActionSubmit({ action }: { action: string }): void {
		this.bulkActionSubmitted.emit({
			action,
			canApplyCandidatesToJob: this.canApplyCandidateToJob,
			selectedApplicantsIds: this.formGroup.value.selectedCandidatesIds,
			allPagesSelected: this.isAllPagesSelected,
		});
	}

	numberOfCardsUpdated(selectedNumber: number): void {
		if (Number.isNaN(selectedNumber) || selectedNumber === undefined) {
			selectedNumber = DEFAULT_LIST_LIMIT;
		}
		this.numberOfSelectedCards = selectedNumber;
		this.filtersV2Service.submitSearch({ key: 'candidatesNumber', value: selectedNumber });
	}

	exportExcel(): void {
		this.candidateSearchService
			.exportExcelCandidateSearch(
				objectWithoutNullableDataV2({
					...this.route.snapshot.queryParams,
					folder: this.folderId,
				}),
			)
			.subscribe(
				() => {
					this.toastService.show(this.translateService.instant('candidate_search.export_to_excel'), {
						classname: 'bg-success text-light',
					});
				},
				() => {
					this.toastService.show(
						this.translateService.instant('dashboard.data_loading_failed_pls_try_again'),
						{
							classname: 'bg-danger text-light',
						},
					);
				},
			);
	}

	onSelectPage({ checked, isSelectAllPagesEvent }: { checked: boolean; isSelectAllPagesEvent: boolean }): void {
		this.isPageSelected = checked;
		this.isAllPagesSelected = isSelectAllPagesEvent && checked;
		this.numberOfSelectedCandidates = this.isPageSelected ? this.allCandidatesIds?.length : 0;
	}

	updateNumberOfCandidates(): void {
		this.numberOfSelectedCandidates = this.formGroup?.value?.selectedCandidatesIds?.length || 0;
	}

	resetSelectors(): void {
		this.isPageSelected = false;
		this.isAllPagesSelected = false;
		this.numberOfSelectedCandidates = 0;
	}

	resetFilter(): void {
		this.resetSelectors();
		this.resetSearch.emit();
	}

	ngOnDestroy(): void {
		this.modalService.dismissAll();
	}
}
