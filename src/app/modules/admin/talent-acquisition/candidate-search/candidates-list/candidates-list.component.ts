import { FormGroup } from '@angular/forms';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { JobSeeker } from '@shared/models/applicant';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Component, Input, OnInit, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { CandidateSearchService } from '../services/candidate-search.service';
import { JobSeekers } from '@shared/models/applicant';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { Filters, FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { ActivatedRoute, Router } from '@angular/router';
import { TagsService } from 'src/app/modules/job-seeker/profile/profile-components/tags/services/tags.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES, LIMIT_10 } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-candidates-list',
	templateUrl: './candidates-list.component.html',
	styleUrls: ['./candidates-list.component.scss'],
})
export class CandidatesListComponent implements OnInit, AfterViewInit {
	@Input() candidates!: JobSeekers | undefined;
	@Input() title = '';
	@Input() hideStatus = false;
	@Input() filters: Filters | null = null;
	@Input() reInitFilterCategoryList = false;
	@Input() searchData!: ElasticResponse;
	@Output() removedFromFolder = new EventEmitter();
	@Output() pageChanged = new EventEmitter();
	@Output() searchSubmitted = new EventEmitter();
	@Output() filterSubmitted = new EventEmitter();
	@Output() searchReset = new EventEmitter();
	@Output() queryParamsChanged = new EventEmitter();
	@Output() cardLimitUpdated = new EventEmitter();
	numberOfApplications: DynamicInput = {
		key: 'sort_applicants_by',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		placeholder: 'talent_acquisition.number_of_candidates',
		options: [
			{ _id: '10', option: '10' },
			{ _id: '25', option: '25' },
			{ _id: '50', option: '50' },
		],
		config: {
			hideTopLabel: true,
			classes: 'w-100',
		},
	};
	searchBarForm: FormGroup = new FormGroup({});
	currency = '';
	filterSchema!: FilterValueSchema[];
	websiteSettings!: WebsiteSettings;
	isCandidateSearch = false;
	numberOfSelectedCards = LIMIT_10;
	constructor(
		private candidateSearchService: CandidateSearchService,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
		public talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private processFilterService: ProcessFiltersService,
		private route: ActivatedRoute,
		private router: Router,
		private tagsService: TagsService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.currency = settings.default_currency;
			this.websiteSettings = settings;
		});
		this.isCandidateSearch = this.router.url.includes('candidate-search');
	}

	queryParamsUpdated(): void {
		this.queryParamsChanged.emit();
	}

	numberOfCardsUpdated(selectedNumber: number): void {
		if (Number.isNaN(selectedNumber) || selectedNumber === undefined) {
			selectedNumber = LIMIT_10;
		}
		this.numberOfSelectedCards = selectedNumber;
		this.cardLimitUpdated.emit(selectedNumber);
	}
	ngAfterViewInit(): void {
		const term = this.route.snapshot?.queryParams?.term;
		if (term) {
			this.searchBarForm.patchValue({
				query: term,
			});
			this.submitSearch(this.searchBarForm.value);
		}
	}

	addTags(event: any, jobseeker: JobSeeker): void {
		const tags = this.tagsService.concatenateTags(event, jobseeker);
		this.submitTags(tags, jobseeker._id);
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.closeModal();
		});
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	filter($event: { filterSchema: FilterValueSchema[]; isOnLoad: boolean; selectedCheckboxes: any }): void {
		this.filterSchema = $event.filterSchema;
		this.filterSubmitted.emit(
			this.processFilterService.processFilters($event.filterSchema, $event.isOnLoad, $event.selectedCheckboxes),
		);
		this.reInitFilterCategoryList = false;
	}

	reset(): void {
		this.processFilterService.resetUrlFilters([
			...(this.filterSchema || []),
			// reset search bar term
			{
				name: 'term',
				control: undefined,
			},
		]);
		this.reInitFilterCategoryList = true;
		this.processFilterService.resetURLExceptActiveTab();
		this.searchBarForm.reset();
		this.numberOfSelectedCards = LIMIT_10;
	}

	submitSearch($event: any): void {
		const currentTerm = this.route.snapshot?.queryParams?.term || '';
		const newTerm = $event.query || '';
		if (currentTerm !== newTerm) {
			this.reInitFilterCategoryList = false;
		}
		this.processFilterService.setupURLFilters(
			{
				...this.route.snapshot.queryParams,
				term: $event.query,
			},
			this.filterSchema,
		);
		if (currentTerm !== newTerm) {
			setTimeout(() => {
				this.reInitFilterCategoryList = true;
			});
		}
	}
}
