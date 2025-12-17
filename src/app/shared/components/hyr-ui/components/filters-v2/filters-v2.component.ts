import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput, DynamicInputConfigs } from '@shared/models/dynamic-input.model';
import { yearMonthDay } from '@shared/utilities/dates';
import {
	DROPDOWN_VALUES,
	EXTENDED_INPUT_BUILDER_TYPES,
	INPUT_BUILDER_TYPES,
	SLIDER_INITIAL_VALUES,
} from '@shared/constants/inputs';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { ActivatedRoute } from '@angular/router';
import { DEBOUNCE_TIME } from '@shared/constants/general';

@Component({
	selector: 'hyr-filters-v2',
	templateUrl: './filters-v2.component.html',
	styleUrls: ['./filters-v2.component.scss'],
})
export class FiltersV2Component implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() searchData!: DynamicInput;
	@Input() withPadding = true;
	@Output() dropdownScrolledToEnd = new EventEmitter();
	@Output() filterDropDownSearched = new EventEmitter();
	extendedInputBuilderTypes = EXTENDED_INPUT_BUILDER_TYPES;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	DROPDOWN_VALUES = DROPDOWN_VALUES;
	DEBOUNCE_TIME = DEBOUNCE_TIME;
	searchDataConfig?: DynamicInputConfigs;
	isShouldHideParentFilter = false;

	constructor(private filtersV2Service: FiltersV2Service, private route: ActivatedRoute) {}

	ngOnInit(): void {
		if (this.searchData.config) {
			this.searchData.config.filterStyle = true;
		}
		if (
			(this.searchData.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES ||
				this.searchData.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES) &&
			this.searchData.config
		) {
			this.searchData.config.vertical = true;
		}
		this.searchDataConfig = this.searchData.config;

		if (this.searchData?.children?.length) {
			this.handleChildDependency({ childInput: this.searchData?.children?.[0] });
		}
	}
	dateUpdated($event: any): void {
		const { input, event } = $event;
		this.setLatestActiveFilter(input.key);
		this.filtersV2Service.submitSearch({ key: input.key, value: yearMonthDay(event.date) });
	}

	// TODO:check calling deleteQueryParameterFromCurrentRoute method inside submitSearch,because both of them has navigate
	dropDownUpdated($event: any): void {
		const { input, event } = $event;
		this.setLatestActiveFilter(event.id ? event.input.key : '');
		this.filtersV2Service.submitSearch(
			{
				key: event.input.key,
				value: event.id
					? event.id
					: this.filtersV2Service.deleteQueryParameterFromCurrentRoute({
							filterName: event.input.key,
					  }),
			},
			input,
		);
	}

	checkboxUpdated($event: any): void {
		const { input, event } = $event;
		this.setLatestActiveFilter(input.answer.length ? event.input.key : '');
		this.handleChildDependency({ childInput: input });
		this.filtersV2Service.submitSearch({
			key: event.input.key,
			value: event?.value ? event?.value : event.control.value,
		});
	}

	handleChildDependency({ childInput }: { childInput: DynamicInput }): void {
		// Parent stored as searchData (your root input)
		const parent = this.searchData;

		// Check if this child belongs to this parent
		if (!parent.children?.length) {
			return;
		}

		// If the child has any selection → disable parent
		this.isShouldHideParentFilter = !!childInput.answer?.length;
	}

	dropDownSearched($event: any): void {
		this.filterDropDownSearched.emit($event);
	}
	phoneUpdated($event: any): void {
		const { input, control } = $event.event;
		this.setLatestActiveFilter(input.key);
		this.filtersV2Service.submitSearch({
			key: input.key,
			value: control.value
				? control.value
				: this.filtersV2Service.deleteQueryParameterFromCurrentRoute({
						filterName: input.key,
				  }),
		});
	}

	sliderRangeUpdated($event: any, input: DynamicInput): void {
		const { from, to } = $event;
		this.setLatestActiveFilter(input.key);
		this.filtersV2Service.submitSearch({
			key: '',
			value: {
				[input.key + '_from']: from ? from : SLIDER_INITIAL_VALUES.MIN,
				[input.key + '_to']: to ? to : SLIDER_INITIAL_VALUES.MAX,
			},
			type: this.filtersV2Service.queryKeyTypes.RANGE,
		});
	}

	textBoxUpdated($event: any): void {
		const { input, event } = $event;
		this.setLatestActiveFilter(input.key);
		const prefix = input?.config?.prefix;
		const formControlValue = event.control.value;
		const value = formControlValue && prefix ? prefix + formControlValue : formControlValue;
		this.filtersV2Service.submitSearch({
			key: input.key,
			value: value
				? value
				: this.filtersV2Service.deleteQueryParameterFromCurrentRoute({
						filterName: input.key,
				  }),
		});
	}

	setLatestActiveFilter(filterKey: string): void {
		this.filtersV2Service.latestActiveFilter = filterKey;
	}

	dropdownScrolledToEndUpdated($event: any): void {
		this.dropdownScrolledToEnd.emit($event);
	}

	getCountryId({ countryKey }: { countryKey: string }): string {
		return this.route.snapshot.queryParams?.[countryKey];
	}
}
