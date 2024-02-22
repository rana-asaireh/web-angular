import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Component, Input, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { JobSeeker, JobSeekers } from '@shared/models/applicant';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, LIMIT_10 } from '@shared/constants/inputs';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { SearchSchemaBuilderComponent } from '../search-schema-builder/search-schema-builder.component';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-candidates-list-v2',
	templateUrl: './candidates-list-v2.component.html',
	styleUrls: ['./candidates-list-v2.component.scss'],
})
export class CandidatesListV2Component implements OnInit {
	@Input() candidates!: JobSeekers | undefined;
	@Input() searchTitle = '';
	@Input() withDynamicFilter = true;
	@Input() searchData!: ElasticResponse;
	@Input() candidateSearchSchema: FiltersSchema[] = [];
	@Input() isLoading = false;
	@Output() searchSubmitted = new EventEmitter();
	@Output() cardLimitUpdated = new EventEmitter();
	@Output() pageChanged = new EventEmitter();
	@Output() resetSearch = new EventEmitter();
	@ViewChild('candidateSearchFilterBuilder') candidateSearchFilterBuilder!: SearchSchemaBuilderComponent;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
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
	numberOfSelectedCards = LIMIT_10;
	searchInputValue = '';
	JOB_POST_GENERAL = JOB_POST_GENERAL;
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private tagsService: TagsService,
		private candidateSearchService: CandidateSearchService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.numberOfSelectedCards = +(params.get('candidatesNumber') || LIMIT_10);
			this.numberOfApplications.answer = [this.numberOfSelectedCards + ''];
			this.searchBarForm.patchValue({ sort_applicants_by: this.numberOfSelectedCards });
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
		});
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.websiteSettings = settings;
		});
		this.isCandidateSearch = this.router.url.includes('candidate-search');
	}
	moveToInternal(): void {
		this.filtersV2Service.latestActiveFilter = '';
		this.searchSubmitted.emit();
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.candidateSearchFilterBuilder.reset();
		this.resetSearch.emit(true);
	}

	numberOfCardsUpdated(selectedNumber: number): void {
		if (Number.isNaN(selectedNumber) || selectedNumber === undefined) {
			selectedNumber = LIMIT_10;
		}
		this.numberOfSelectedCards = selectedNumber;
		this.filtersV2Service.submitSearch({ key: 'candidatesNumber', value: selectedNumber });
	}

	addTags(event: { tags: (string | { label: string })[] }, candidate: JobSeeker): void {
		const tags = this.tagsService.generateTags(event);
		this.submitTags(tags, candidate._id);
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
			});
			this.searchSubmitted.emit();
		});
	}
	exportExcel(): void {
		this.candidateSearchService
			.exportExcelCandidateSearch(
				objectWithoutNullableDataV2({
					...this.route.snapshot.queryParams,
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
}
