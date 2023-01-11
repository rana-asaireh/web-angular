import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { yearMonthDay } from '@shared/utilities/dates';
import {
	CONTROLLER_TYPES,
	EXTENDED_INPUT_BUILDER_TYPES,
	INPUT_BUILDER_TYPES,
	SLIDER_INITIAL_VALUES,
} from '@shared/constants/inputs';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { SelectedCategory } from '@shared/models/tag.model';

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
	CONTROLLER_TYPES = CONTROLLER_TYPES;
	constructor(private filtersV2Service: FiltersV2Service) {}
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
		this.formatSelectedTag($event, this.INPUT_BUILDER_TYPES.DATE);
	}

	dropDownUpdated($event: any): void {
		this.setLatestActiveFilter($event.event.input.key);
		this.filtersV2Service.submitSearch({
			key: $event.event.input.key,
			value: $event.event.id
				? $event.event.id
				: this.filtersV2Service.deleteQueryParameterFromCurrentRoute($event.event.input.key),
		});
		this.formatSelectedTag($event, this.INPUT_BUILDER_TYPES.DROPDOWN_LIST);
	}

	checkboxUpdated($event: any): void {
		this.setLatestActiveFilter($event.input.answer.length ? $event.event.input.key : '');
		const value = $event.event?.value ? $event.event?.value : $event.event.control.value;
		this.filtersV2Service.submitSearch({
			key: $event.event.input.key,
			value,
		});
		this.formatSelectedTag($event, this.CONTROLLER_TYPES.CHECKBOX);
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
		this.formatSelectedTag($event, this.extendedInputBuilderTypes.SLIDER, input);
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
	}

	setLatestActiveFilter(filterKey: string): void {
		this.filtersV2Service.latestActiveFilter = filterKey;
	}

	formatSelectedTag($event: any, type?: string, dynamicInput?: DynamicInput): void {
		if (!this.isHandleSelectedTags) {
			return;
		}

		let selectedCategories!: SelectedCategory[];

		if (type && type === this.extendedInputBuilderTypes.SLIDER && dynamicInput) {
			selectedCategories = [
				{
					key: dynamicInput.key + '_from',
					tags: [
						{
							label: dynamicInput.key + '_from',
							id: dynamicInput.key + '_from',
							value: $event.from ? $event.from : SLIDER_INITIAL_VALUES.MIN,
						},
					],
					value: $event.from ? $event.from : SLIDER_INITIAL_VALUES.MIN,
				},
				{
					key: dynamicInput.key + '_to',
					tags: [
						{
							label: dynamicInput.key + '_to',
							id: dynamicInput.key + '_to',
							value: $event.to ? $event.to : SLIDER_INITIAL_VALUES.MIN,
						},
					],
					value: $event.from ? $event.from : SLIDER_INITIAL_VALUES.MAX,
				},
			];
		} else if (
			type === this.CONTROLLER_TYPES.CHECKBOX &&
			$event.input.type !== this.INPUT_BUILDER_TYPES.SINGLE_CHOICES
		) {
			const tags = $event.input.answer.map((_id: string) => {
				return {
					label: $event.event.input.key,
					id: $event.input.options.find((option: any) => option._id === _id || option.option === _id)?.[
						['other_search', 'status'].includes($event.event.input.key) ? 'option' : '_id'
					],
					value: $event.input.options.find((option: any) => option._id === _id || option.option === _id)
						?.label,
				};
			});

			selectedCategories = [
				{
					key: $event.event.input.key,
					tags,
					value: $event.event?.value ? $event.event?.value : $event.event.control.value,
				},
			];
		} else if (type === this.INPUT_BUILDER_TYPES.DATE) {
			const value = yearMonthDay($event.event.date);
			selectedCategories = [
				{
					key: $event.input.key,
					tags: [{ label: $event.input.label, id: value, value }],
					value,
				},
			];
		} else if (type === this.INPUT_BUILDER_TYPES.DROPDOWN_LIST) {
			const value = $event.event.id;
			selectedCategories = [
				{
					key: $event.event.input.key,
					tags: [
						{
							label: $event.event.input.key,
							id: value,
							value: $event.input.options.find((option: any) => option._id === value).option,
						},
					],
					value: $event.event.id,
				},
			];
		} else {
			const value = $event.event?.value ? $event.event?.value : $event.event.control.value;
			selectedCategories = [
				{
					key: $event.event.input.key,
					tags: [{ label: $event.event.input.key, id: value, value }],
					value,
				},
			];
		}

		this.filtersV2Service.updateSelectedCategories(selectedCategories);
	}
}
