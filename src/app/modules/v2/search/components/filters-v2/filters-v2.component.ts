import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES, SLIDER_INITIAL_VALUES } from '@shared/constants/inputs';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { SelectedFilterTag } from '@shared/models/tag.model';

@Component({
	selector: 'hyr-filters-v2',
	templateUrl: './filters-v2.component.html',
	styleUrls: ['./filters-v2.component.scss'],
})
export class FiltersV2Component implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() searchData!: DynamicInput;
	@Input() isHandleSelectedTags = false;

	extendedInputBuilderTypes = EXTENDED_INPUT_BUILDER_TYPES;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;

	constructor(private filtersV2Service: FiltersV2Service) {}
	ngOnInit() {
		if (this.searchData.config) {
			this.searchData.config.filterStyle = true;
		}
		if (this.searchData.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES && this.searchData.config) {
			this.searchData.config.vertical = true;
		}
	}
	dateUpdated($event: any): void {
		this.setLatestActiveFilter($event.input.key);
		this.filtersV2Service.submitSearch({ key: $event.input.key, value: yearMonthDay($event.event.date) });
	}

	dropDownUpdated($event: any): void {
		this.setLatestActiveFilter($event.event.input.key);
		this.filtersV2Service.submitSearch({
			key: $event.event.input.key,
			value: $event.event.id
				? $event.event.id
				: this.filtersV2Service.deleteQueryParameterFromCurrentRoute($event.event.input.key),
		});
	}

	checkboxUpdated($event: any): void {
		this.setLatestActiveFilter($event.input.answer.length ? $event.event.input.key : '');
		const value = $event.event?.value ? $event.event?.value : $event.event.control.value;
		this.filtersV2Service.submitSearch({
			key: $event.event.input.key,
			value,
		});
		this.formatSelectedTag($event, 'checkbox');
	}

	phoneUpdated($event: any): void {
		this.setLatestActiveFilter($event.event.input.key);
		this.filtersV2Service.submitSearch({
			key: $event.event.input.key,
			value: $event.event.control.value
				? $event.event.control.value
				: this.filtersV2Service.deleteQueryParameterFromCurrentRoute($event.event.input.key),
		});
		this.formatSelectedTag($event);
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
		this.formatSelectedTag($event, 'slider', input);
	}

	textBoxUpdated($event: any): void {
		this.setLatestActiveFilter($event.input.key);
		this.filtersV2Service.submitSearch({
			key: $event.input.key,
			value: $event.event.control.value
				? $event.event.control.value
				: this.filtersV2Service.deleteQueryParameterFromCurrentRoute($event.input.key),
		});

		this.formatSelectedTag($event);

		// if (this.isHandleSelectedTags) {
		// 	const tags = [
		// 		{
		// 			category: $event.input.key,
		// 			label: $event.input.label,
		// 			value: $event.event.control.value,
		// 			_id: '',
		// 		},
		// 	];
		// 	this.filtersV2Service.updateSelectedFilterTags(tags, $event.input.key);
		// }
	}

	setLatestActiveFilter(filterKey: string): void {
		this.filtersV2Service.latestActiveFilter = filterKey;
	}

	formatSelectedTag($event: any, type?: string, dynamicInput?: DynamicInput): void {
		if (!this.isHandleSelectedTags) {
			return;
		}

		let tags!: SelectedFilterTag[];

		if (type && type === 'slider' && dynamicInput) {
			tags = [
				{
					category: dynamicInput.key,
					label: dynamicInput.label,
					value: `${$event.from} - ${$event.to}`,
					_id: {
						[dynamicInput.key + '_from']: $event.from ? $event.from : SLIDER_INITIAL_VALUES.MIN,
						[dynamicInput.key + '_to']: $event.to ? $event.to : SLIDER_INITIAL_VALUES.MAX,
					},
				},
			];
		} else if (type === 'checkbox' && $event.input.type !== 'single_choices') {
			tags = $event.input.answer.map((_id: string) => {
				return {
					category: $event.input.key,
					label: $event.input.options.find((option: any) => option._id === _id || option.option === _id)
						?.label,
					_id,
				};
			});
		} else {
			const value = $event.event?.value ? $event.event?.value : $event.event.control.value;
			tags = [
				{
					category: $event.input.key,
					label: $event.input.label,
					value,
					_id: value,
				},
			];
		}

		this.filtersV2Service.updateSelectedFilterTags(tags, $event.input?.key);
	}
}
