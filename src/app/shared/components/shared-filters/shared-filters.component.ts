import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SEARCH_BAR_FILTER_OPTIONS } from '@shared/constants/inputs';
import { ActivatedRoute, Router } from '@angular/router';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { isNotNullable, objectDeepCopy } from '@shared/utilities/object';

@Component({
	selector: 'hyr-shared-filters',
	templateUrl: './shared-filters.component.html',
	styleUrls: ['./shared-filters.component.scss'],
})
export class SharedFiltersComponent implements OnInit, OnChanges {
	@Input() isLoading = false;
	@Input() hideFilter = false;
	@Input() hasReset = false;
	@Input() hideInputSearch = false;
	@Input() showRangeTo = false;
	@Input() showRangeFrom = false;
	@Input() filterOptions: { id: number; key: string; value: string }[] = [];
	@Input() filterPlaceHolder = '';
	@Input() filter? = FilterStatusOptions.ACTIVE as string;
	@Input() queryValue? = '';
	@Input() rangeToValue = 0;
	@Input() rangeFromValue = 0;
	@Input() searchLabel = '';
	@Input() disableReset = false;
	@Input() extraFilters: DynamicInput[] = [];
	@Input() functionProvided = false;
	@Input() showClearIcon = false;
	// for cities search bar because search bar used twice in countries and cities page
	@Input() shouldReflectOnUrl = true;
	@Output() filterChange = new EventEmitter();
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() queryFieldChange = new EventEmitter<any>();
	@Output() extraFilterSearch = new EventEmitter<any>();
	@Input() form: FormGroup = new FormGroup({});
	formData: any = {};
	@Input() filterKey = '';
	SEARCH_BAR_FILTER_OPTIONS = objectDeepCopy(SEARCH_BAR_FILTER_OPTIONS);
	filterInput: Dropdown = new Dropdown({
		key: 'filter',
		label: 'Search',
		config: {
			hideTopLabel: true,
			isSearchable: false,
			isFilterField: true,
		},
		options: this.filterOptions && this.filterOptions.length ? this.filterOptions : this.SEARCH_BAR_FILTER_OPTIONS,
		validation: { required: false },
		placeholder: this.filterPlaceHolder || 'settings.admin.status_key',
		value: this.filter || '',
	});
	rangeFrom: InputBase<string> = new TextBox({
		key: 'rangeFrom',
		label: 'others.range_from',
		type: 'number',
		config: {
			hideTopLabel: true,
		},
		validation: { required: false },
	});
	rangeTo: InputBase<string> = new TextBox({
		key: 'rangeTo',
		label: 'others.range_to',
		type: 'number',
		config: {
			hideTopLabel: true,
		},
		validation: { required: false },
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public translateService: TranslateService,
		private router: Router,
		private route: ActivatedRoute,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		if (!this.functionProvided) {
			this.route.queryParams.subscribe(param => {
				this.filterInput.value = this.filterKey
					? this.showClearIcon
						? this.formData[this.filterKey]
						: ''
					: this.showClearIcon
					? param?.filter
					: FilterStatusOptions.ACTIVE;

				this.rangeFrom.value = param?.rangeFrom || '';
				this.rangeTo.value = param?.rangeTo || '';
				this.filterInput = { ...this.filterInput };
				if (this.shouldReflectOnUrl) {
					this.form.controls.filter?.setValue(this.filterInput.value);
				}
				if (this.showRangeFrom) {
					this.form.controls.rangeFrom.setValue(this.rangeFrom.value);
				}
				if (this.showRangeTo) {
					this.form.controls.rangeTo.setValue(this.rangeTo.value);
				}
			});
		}
		this.generateFilterInput();
		this.addFormInputs();
		this.filterInput.options = this.filterInput?.options?.map((item: any) => {
			item.value = `settings.admin.status.${item.key}`;
			return item;
		});

		this.filterInput.options =
			this.filterOptions && this.filterOptions.length ? this.filterOptions : this.SEARCH_BAR_FILTER_OPTIONS;
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.filter?.currentValue) {
			const key = this.filterKey || 'filter';
			this.form.controls[key]?.setValue(this.filter);
			this.filterInput.value = this.filter;
		}
	}

	generateFilterInput(): void {
		this.filterInput = new Dropdown({
			key: this.filterKey ? this.filterKey : 'filter',
			label: 'Search',
			config: {
				hideTopLabel: true,
				canClearAll: this.showClearIcon ? true : false,
			},
			options:
				this.filterOptions && this.filterOptions.length ? this.filterOptions : this.SEARCH_BAR_FILTER_OPTIONS,
			validation: { required: false },
			placeholder: this.filterPlaceHolder || 'settings.admin.status_key',
			value: this.showClearIcon ? '' : this.filter,
		});
	}

	onSubmit(): void {
		this.trimQuery();
		this.formData = this.form.value;
		const rangeQuery = [];
		if (this.showRangeFrom) {
			rangeQuery.push({ key: 'rangeFrom', value: this.formData.rangeFrom });
		}
		if (this.showRangeTo) {
			rangeQuery.push({ key: 'rangeTo', value: this.formData.rangeTo });
		}
		if (rangeQuery.length) {
			this.filtersV2Service.addSearchBarValuesToUrl([
				{ key: 'query', value: this.formData.query },
				...rangeQuery,
			]);
		}
		if (!this.showRangeFrom && !this.showRangeTo && !this.extraFilters.length) {
			if (this.formData.filter && !isNotNullable(this.formData.query)) {
				this.filtersV2Service.addSearchBarValuesToUrl([{ key: 'filter', value: this.formData.filter }]);
			} else if (!(this.formData.filter || this.formData[this.filterKey]) && isNotNullable(this.formData.query)) {
				this.filtersV2Service.addSearchBarValuesToUrl([{ key: 'query', value: this.formData.query }]);
			} else if (this.shouldReflectOnUrl) {
				this.filtersV2Service.addSearchBarValuesToUrl([
					{ key: 'filter', value: this.formData.filter },
					{ key: 'query', value: this.formData.query },
				]);
			}
		}
		// to handle extra filters searching
		if (this.extraFilters.length) {
			const extraFiltersParams: { key: string; value: string | string[] }[] = [];
			this.extraFilters.forEach(extraFilter => {
				if (this.formData[extraFilter.key]) {
					extraFiltersParams.push({ key: extraFilter.key, value: this.formData[extraFilter.key] });
				}
			});
			this.filtersV2Service.addSearchBarValuesToUrl([
				{ key: 'filter', value: this.formData?.filter },
				...(isNotNullable(this.formData?.query) ? [{ key: 'query', value: this.formData.query }] : []),
				...extraFiltersParams,
			]);
		}
		this.formSubmitted.emit(this.formData);
	}

	trimQuery(): void {
		const query = this.form.get('query');
		if (query?.value) {
			query.setValue(query.value.trim());
		}
	}

	queryFieldChanged(event: any): void {
		this.queryFieldChange.emit(event);
	}

	addFormInputs(): void {
		this.form.addControl(
			this.filterKey ? this.filterKey : 'filter',
			this.inputsGenerator.generateFormControl(this.filterInput),
		);
		if (this.showRangeFrom) {
			this.form.addControl('rangeFrom', this.inputsGenerator.generateFormControl(this.rangeFrom));
		}
		if (this.showRangeTo) {
			this.form.addControl('rangeTo', this.inputsGenerator.generateFormControl(this.rangeTo));
		}
	}

	dropdownChanged($event: any): void {
		if (this.functionProvided) {
			return this.onSubmit();
		}
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: { ...this.route.snapshot.queryParams, [$event.input.key]: $event.id, page: 1 },
		});
	}
}
