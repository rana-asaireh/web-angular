import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Dropdown } from '../form-inputs/components/dropdown/dropdown';
import { TextBox } from '../form-inputs/components/text-box/text-box';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';
import { SEARCH_BAR_FILTER_OPTIONS } from '@shared/constants/inputs';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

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
	@Input() filter = '';
	@Input() queryValue = '';
	@Input() rangeToValue = 0;
	@Input() rangeFromValue = 0;
	@Input() searchLabel = '';
	@Input() disableReset = false;
	@Input() extraFilters: DynamicInput[] = [];
	@Output() filterChange = new EventEmitter();
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() queryFieldChange = new EventEmitter<any>();
	@Output() searchReset = new EventEmitter<any>();
	@Output() extraFilterSearch = new EventEmitter<any>();

	@Input() form: FormGroup = new FormGroup({});
	formData: any = {};

	query: InputBase<string> = new TextBox({
		key: 'query',
		label: this.searchLabel || 'others.search',
		placeholder: this.searchLabel || 'others.search',
		config: {
			hideTopLabel: true,
			classes: 'form-control-md',
		},
		validation: { required: false },
		value: this.queryValue || '',
	});

	filterInput: Dropdown = new Dropdown({
		key: 'filter',
		label: 'Search',
		config: {
			hideTopLabel: true,
		},
		options: this.filterOptions && this.filterOptions.length ? this.filterOptions : SEARCH_BAR_FILTER_OPTIONS,
		validation: { required: false },
		placeholder: this.filterPlaceHolder || 'settings.admin.status',
		value: this.filter || '',
	});
	rangeFrom: InputBase<string> = new TextBox({
		key: 'rangeFrom',
		label: 'others.range_from',
		config: {
			hideTopLabel: true,
			classes: 'form-control-md',
		},
		validation: { required: false },
	});
	rangeTo: InputBase<string> = new TextBox({
		key: 'rangeTo',
		label: 'others.range_to',
		config: {
			hideTopLabel: true,
			classes: 'form-control-md',
		},
		validation: { required: false },
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public translateService: TranslateService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.addFormInputs();
		this.query.label = this.searchLabel || this.translateService.instant('others.shared.search_bar.label');
		this.filterInput.options = this.filterInput?.options?.map((item: any) => {
			item.value = `settings.admin.status.${item.key}`;
			return item;
		});
		this.filterInput.options =
			this.filterOptions && this.filterOptions.length ? this.filterOptions : SEARCH_BAR_FILTER_OPTIONS;
		setTimeout(() => {
			this.form.controls.filter.setValue(this.filter);
			if (!this.hideInputSearch) {
				this.form.controls.query.setValue(this.queryValue);
			}
			if (this.showRangeFrom) {
				this.form.controls.rangeFrom.setValue(this.rangeFromValue);
			}
			if (this.showRangeTo) {
				this.form.controls.rangeTo.setValue(this.rangeToValue);
			}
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
		let rangeQuery = {};
		if (this.showRangeFrom) {
			rangeQuery = { key: 'rangeFrom', value: this.formData.rangeFrom };
		}
		if (this.showRangeTo) {
			rangeQuery = { key: 'rangeTo', value: this.formData.rangeTo };
		}
		if (Object.keys(rangeQuery).length) {
			this.filtersV2Service.addSearchBarValuesToUrl([
				{ key: 'filter', value: this.formData.filter },
				{ key: 'query', value: this.formData.query },
				//rangeQuery
			]);
		}
		this.filtersV2Service.addSearchBarValuesToUrl([
			{ key: 'filter', value: this.formData.filter },
			{ key: 'query', value: this.formData.query },
		]);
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
		this.form.addControl('filter', this.inputsGenerator.generateFormControl(this.filterInput));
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
