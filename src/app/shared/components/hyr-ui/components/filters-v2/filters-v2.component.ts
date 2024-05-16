import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { yearMonthDay } from '@shared/utilities/dates';
import {
	CONTROLLER_TYPES,
	DROPDOWN_VALUES,
	EXTENDED_INPUT_BUILDER_TYPES,
	INPUT_BUILDER_TYPES,
	SLIDER_INITIAL_VALUES,
} from '@shared/constants/inputs';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { ActivatedRoute } from '@angular/router';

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
	CONTROLLER_TYPES = CONTROLLER_TYPES;
	DROPDOWN_VALUES = DROPDOWN_VALUES;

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
	}
	dateUpdated($event: any): void {
		this.setLatestActiveFilter($event.input.key);
		this.filtersV2Service.submitSearch({ key: $event.input.key, value: yearMonthDay($event.event.date) });
	}

	// TODO:check calling deleteQueryParameterFromCurrentRoute method inside submitSearch,because both of them has navigate
	dropDownUpdated($event: any): void {
		this.setLatestActiveFilter($event.event.input.key);
		this.filtersV2Service.submitSearch(
			{
				key: $event.event.input.key,
				value: $event.event.id
					? $event.event.id
					: this.filtersV2Service.deleteQueryParameterFromCurrentRoute({
							filterName: $event.event.input.key,
							input: $event.input,
					  }),
			},
			$event.input,
		);
	}

	checkboxUpdated($event: any): void {
		this.setLatestActiveFilter($event.input.answer.length ? $event.event.input.key : '');
		this.filtersV2Service.submitSearch({
			key: $event.event.input.key,
			value: $event.event?.value ? $event.event?.value : $event.event.control.value,
		});
	}
	dropDownSearched($event: any): void {
		this.filterDropDownSearched.emit($event);
	}
	phoneUpdated($event: any): void {
		this.setLatestActiveFilter($event.event.input.key);
		this.filtersV2Service.submitSearch({
			key: $event.event.input.key,
			value: $event.event.control.value
				? $event.event.control.value
				: this.filtersV2Service.deleteQueryParameterFromCurrentRoute({
						filterName: $event.event.input.key,
						input: $event.input,
				  }),
		});
	}

	sliderRangeUpdated($event: any, input: DynamicInput): void {
		this.setLatestActiveFilter(input.key);
		this.filtersV2Service.submitSearch({
			key: '',
			value: {
				[input.key + '_from']: $event.from ? $event.from : SLIDER_INITIAL_VALUES.MIN,
				[input.key + '_to']: $event.to ? $event.to : SLIDER_INITIAL_VALUES.MAX,
			},
			type: this.filtersV2Service.queryKeyTypes.RANGE,
		});
	}

	textBoxUpdated($event: any): void {
		this.setLatestActiveFilter($event.input.key);
		const prefix = $event.input?.config?.prefix;
		const formControlValue = $event.event.control.value;
		const value = formControlValue && prefix ? prefix + formControlValue : formControlValue;
		this.filtersV2Service.submitSearch({
			key: $event.input.key,
			value: value
				? value
				: this.filtersV2Service.deleteQueryParameterFromCurrentRoute({
						filterName: $event.input.key,
						input: $event.input,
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
