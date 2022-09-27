import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { EXTENDED_INPUT_BUILDER_TYPES, SLIDER_INITIAL_VALUES } from '@shared/constants/inputs';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-dynamic-filters-v2',
	templateUrl: './dynamic-filters-v2.component.html',
	styleUrls: ['./dynamic-filters-v2.component.scss'],
})
export class DynamicFiltersV2Component {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() searchData!: DynamicInput;
	queryKeyTypes = {
		SPECIFIC: 'specific',
		RANGE: 'range',
	};
	extendedInputBuilderTypes = EXTENDED_INPUT_BUILDER_TYPES;
	sliderInitialValues = SLIDER_INITIAL_VALUES;

	constructor(private dynamicFilterService: FiltersV2Service) {}

	dateUpdated($event: any): void {
		this.setLatestActiveFilter($event.input.key);
		this.dynamicFilterService.submitSearch({ key: $event.input.key, value: yearMonthDay($event.event.date) });
	}

	dropDownUpdated($event: any): void {
		this.setLatestActiveFilter($event.event.input.key);
		this.dynamicFilterService.submitSearch({
			key: $event.event.input.key,
			value: $event.event.id ? $event.event.id : null,
		});
	}

	checkboxUpdated($event: any): void {
		this.setLatestActiveFilter($event.event.input.key);
		this.dynamicFilterService.submitSearch({
			key: $event.event.input.key,
			value: $event.event?.value ? $event.event?.value : $event.event.control.value,
		});
	}

	phoneUpdated($event: any): void {
		this.setLatestActiveFilter($event.event.input.key);
		this.dynamicFilterService.submitSearch({
			key: $event.event.input.key,
			value: $event.event.control.value ? $event.event.control.value : null,
		});
	}

	sliderRangeUpdated($event: any, input: DynamicInput): void {
		this.setLatestActiveFilter(input.key);
		this.dynamicFilterService.submitSearch({
			key: '',
			value: {
				[input.key + '_from']: $event.from ? $event.from : SLIDER_INITIAL_VALUES.MIN,
				[input.key + '_to']: $event.to ? $event.to : SLIDER_INITIAL_VALUES.MAX,
			},
			type: this.queryKeyTypes.RANGE,
		});
	}

	textBoxUpdated($event: any): void {
		this.setLatestActiveFilter($event.input.key);
		this.dynamicFilterService.submitSearch({
			key: $event.input.key,
			value: $event.event.control.value ? $event.event.control.value : null,
		});
	}

	setLatestActiveFilter(filterKey: string) {
		this.dynamicFilterService.latestActiveFilter = filterKey;
	}
}
