import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Dropdown } from '../form-inputs/components/dropdown/dropdown';
import { TextBox } from '../form-inputs/components/text-box/text-box';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';
import { SEARCH_BAR_FILTER_OPTIONS } from '@shared/constants/inputs';
import { ActivatedRoute } from '@angular/router';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { isNotNullable } from '@shared/utilities/object';

@Component({
	selector: 'hyr-search-bar',
	templateUrl: './search-bar.component.html',
	styleUrls: ['./search-bar.component.scss'],
})
export class SearchBarComponent implements OnInit {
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
	// for cities search bar because search bar used twice in countries and cities page
	@Input() shouldReflectOnUrl = true;
	@Output() filterChange = new EventEmitter();
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() queryFieldChange = new EventEmitter<any>();
	@Output() searchReset = new EventEmitter<any>();
	@Output() extraFilterSearch = new EventEmitter<any>();
	@Input() form: FormGroup = new FormGroup({});
	formData: any = {};
	@Input() filterKey = '';
	filterInput!: Dropdown;
	query: InputBase<string> = new TextBox({
		key: 'query',
		label: this.searchLabel || 'others.search',
		placeholder: this.searchLabel || 'others.search',
		config: {
			hideTopLabel: true,
			classes: 'form-control-md',
			isFilterField: true,
		},
		validation: { required: false },
		value: this.queryValue || '',
		searchable: true,
	});

	rangeFrom: InputBase<string> = new TextBox({
		key: 'rangeFrom',
		label: 'others.range_from',
		type: 'number',
		config: {
			hideTopLabel: true,
			classes: 'form-control-md',
		},
		validation: { required: false },
	});
	rangeTo: InputBase<string> = new TextBox({
		key: 'rangeTo',
		label: 'others.range_to',
		type: 'number',
		config: {
			hideTopLabel: true,
			classes: 'form-control-md',
		},
		validation: { required: false },
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public translateService: TranslateService,
		private route: ActivatedRoute,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.generateFilterInput();
		this.addFormInputs();
		this.query.label = this.searchLabel || this.translateService.instant('others.shared.search_bar.label');
		this.filterInput.options = this.filterInput?.options?.map((item: any) => {
			item.value = `settings.admin.status.${item.key}`;
			return item;
		});
		this.route.queryParams.subscribe(param => {
			this.filterInput.value = this.filterKey
				? this.formData[this.filterKey] || FilterStatusOptions.ACTIVE
				: param?.filter || FilterStatusOptions.ACTIVE;
			this.query.value = param?.query || '';
			this.rangeFrom.value = param?.rangeFrom || '';
			this.rangeTo.value = param?.rangeTo || '';
			this.filterInput = { ...this.filterInput };
			if (this.shouldReflectOnUrl) {
				this.form.controls.filter.setValue(this.filterInput.value);
				this.form.controls.query.setValue(this.query.value);
			}
			if (this.showRangeFrom) {
				this.form.controls.rangeFrom.setValue(this.rangeFrom.value);
			}
			if (this.showRangeTo) {
				this.form.controls.rangeTo.setValue(this.rangeTo.value);
			}
		});
		this.filterInput.options =
			this.filterOptions && this.filterOptions.length ? this.filterOptions : SEARCH_BAR_FILTER_OPTIONS;
	}
	generateFilterInput(): void {
		this.filterInput = new Dropdown({
			key: this.filterKey ? this.filterKey : 'filter',
			label: 'Search',
			config: {
				hideTopLabel: true,
			},
			options: this.filterOptions && this.filterOptions.length ? this.filterOptions : SEARCH_BAR_FILTER_OPTIONS,
			validation: { required: false },
			placeholder: this.filterPlaceHolder || 'settings.admin.user_status',
			value: this.filter || '',
		});
	}
	ngOnChange(changes: SimpleChanges): void {
		if (changes.filter?.currentValue) {
			this.form.controls.filter?.setValue(this.filter);
		}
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
		this.form.addControl('query', this.inputsGenerator.generateFormControl(this.query));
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

	reset(): void {
		this.form.reset();
		this.searchReset.emit();
	}
}
