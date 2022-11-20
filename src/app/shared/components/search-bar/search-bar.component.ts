import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Dropdown } from '../form-inputs/components/dropdown/dropdown';
import { TextBox } from '../form-inputs/components/text-box/text-box';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';
import { SEARCH_BAR_FILTER_OPTIONS } from '@shared/constants/inputs';
import { ActivatedRoute, Router } from '@angular/router';
// import { FilterStatusOptions } from '@shared/models/dropdown-values.model';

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
	@Input() searchLabel = '';
	@Input() disableReset = false;
	@Input() extraFilters: DynamicInput[] = [];
	@Output() filterChange = new EventEmitter();
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() queryFieldChange = new EventEmitter<any>();
	@Output() searchReset = new EventEmitter<any>();
	@Output() extraFilterSearch = new EventEmitter<any>();

	@Input() form: FormGroup = new FormGroup({});
	formData = {};

	query: InputBase<string> = new TextBox({
		key: 'query',
		label: this.searchLabel || 'others.search',
		placeholder: this.searchLabel || 'others.search',
		config: {
			hideTopLabel: true,
		},
		validation: { required: false },
	});

	filterInput: Dropdown = new Dropdown({
		key: 'status',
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
		},
		validation: { required: false },
	});
	rangeTo: InputBase<string> = new TextBox({
		key: 'rangeTo',
		label: 'others.range_to',
		config: {
			hideTopLabel: true,
		},
		validation: { required: false },
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public translateService: TranslateService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(param => {
			if (param.status) {
				this.filterInput.value = param.status;
			} else {
				this.filterInput.value = 'active';
			}
		});
		this.addFormInputs();
		this.query.label = this.searchLabel || this.translateService.instant('others.shared.search_bar.label');
		this.filterInput.options = this.filterInput?.options?.map((item: any) => {
			item.value = `settings.admin.status.${item.key}`;
			return item;
		});
		this.filterInput.options =
			this.filterOptions && this.filterOptions.length ? this.filterOptions : SEARCH_BAR_FILTER_OPTIONS;
	}
	ngOnChange(changes: SimpleChanges): void {
		console.log(changes);
		if (changes.filter?.currentValue) {
			this.form.controls.filter?.setValue(changes.filter?.currentValue);
		}
	}
	onSubmit(): void {
		this.formData = this.form.value;
		this.formSubmitted.emit(this.formData);
	}

	queryFieldChanged(event: any): void {
		this.queryFieldChange.emit(event);
	}

	addFormInputs(): void {
		this.form.addControl('query', this.inputsGenerator.generateFormControl(this.query));
		this.form.addControl('status', this.inputsGenerator.generateFormControl(this.filterInput));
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

	dropdownChanged($event: any): void {
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { ...this.activatedRoute.snapshot.queryParams, [$event.input.key]: $event.id },
			replaceUrl: true,
		});
	}
}
