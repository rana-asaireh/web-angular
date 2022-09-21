import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { JobSeekers } from '@shared/models/applicant';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, LIMIT_10 } from '@shared/constants/inputs';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { DynamicFiltersV2Service } from '../../services/dynamic-filters-v2.service';

@Component({
	selector: 'hyr-candidates-list-v2',
	templateUrl: './candidates-list-v2.component.html',
	styleUrls: ['./candidates-list-v2.component.scss'],
})
export class CandidatesListV2Component implements OnInit {
	@Input() candidates!: JobSeekers | undefined;
	@Input() title = '';
	@Input() withDynamicFilter = true;
	@Input() searchData!: ElasticResponse;
	@Input() candidateSearchSchema: FiltersSchema[] = [];
	@Output() searchSubmitted = new EventEmitter();
	@Output() cardLimitUpdated = new EventEmitter();
	@Output() pageChanged = new EventEmitter();
	@Output() resetSearch = new EventEmitter();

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
	websiteSettings!: WebsiteSettings;
	isCandidateSearch = false;
	numberOfSelectedCards = LIMIT_10;
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		private dynamicFiltersService: DynamicFiltersV2Service,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.currency = settings.default_currency;
			this.websiteSettings = settings;
		});
		this.isCandidateSearch = this.router.url.includes('candidate-search');
	}

	reset(event: FormGroup) {
		event.reset();
		this.dynamicFiltersService.setLatestActiveFilter('');
		const resetUrlParams = {};
		Object.keys(this.route.snapshot.queryParams).map(param => {
			resetUrlParams[param] = null;
		});
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: resetUrlParams,
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
		this.resetSearch.emit(true);
	}

	numberOfCardsUpdated(selectedNumber: number): void {
		if (Number.isNaN(selectedNumber) || selectedNumber === undefined) {
			selectedNumber = LIMIT_10;
		}
		this.numberOfSelectedCards = selectedNumber;
		this.cardLimitUpdated.emit(selectedNumber);
	}
}
