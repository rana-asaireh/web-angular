import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { yearMonthDay } from '@shared/utilities/dates';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES, SLIDER_INITIAL_VALUES } from '@shared/constants/inputs';
import { DynamicFiltersV2Service } from '../../services/dynamic-filters-v2.service';

@Component({
	selector: 'hyr-dynamic-filters-v2',
	templateUrl: './dynamic-filters-v2.component.html',
	styleUrls: ['./dynamic-filters-v2.component.scss'],
})
export class DynamicFiltersV2Component implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() searchData!: DynamicInput;
	@Input() resetFilters = false;
	@Input() reInitFilterCategoryList = false;
	@Input() isStaticFilterChanged = false;
	@Output() dynamicFilterChanged = new EventEmitter();
	//@Output() resetIsStaticFilterChanged = new EventEmitter<any>();

	dynamicFilterFields: DynamicInput[] = [];
	staticFilterFields: DynamicInput[] = [];
	queryKeyTypes = {
		SPECIFIC: 'specific',
		RANGE: 'range',
	};

	params: any = {};
	queryParamsValues: string[] = [];
	formFieldKeys: string[] = [];
	currentClickedInput = '';
	extendedInputBuilderTypes = EXTENDED_INPUT_BUILDER_TYPES;
	sliderInitialValues = SLIDER_INITIAL_VALUES;

	constructor(
		private dynamicFilterService: DynamicFiltersV2Service,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.router.events.subscribe((event: any) => {
			if (event instanceof NavigationEnd) {
				if (
					Object.entries(this.activatedRoute.snapshot.queryParams).length === 0 ||
					!this.dynamicFilterService.isThereSharedElements(
						this.formFieldKeys,
						Object.keys(this.activatedRoute.snapshot.queryParams),
					)
				) {
					this.formGroup.reset();
					this.dynamicFilterFields.forEach((dynamicFilterField: DynamicInput) => {
						dynamicFilterField.value = [];
						dynamicFilterField.answer = [];
						if (dynamicFilterField.config?.show_filter_as === EXTENDED_INPUT_BUILDER_TYPES.SLIDER) {
							dynamicFilterField.config = {
								...dynamicFilterField.config,
								min: this.activatedRoute.snapshot.queryParams[dynamicFilterField.key + '-from']
									? this.activatedRoute.snapshot.queryParams[dynamicFilterField.key + '-from']
									: SLIDER_INITIAL_VALUES.MIN,
								max: this.activatedRoute.snapshot.queryParams[dynamicFilterField.key + '-to']
									? this.activatedRoute.snapshot.queryParams[dynamicFilterField.key + '-to']
									: SLIDER_INITIAL_VALUES.MAX,
							};
						}
						dynamicFilterField.keyReference = Math.random();
					});
				}
			}
		});
	}

	ngOnChanges(): void {
		if (this.reInitFilterCategoryList || !this.dynamicFilterFields.length) {
			//this.getFilterFields();
			this.currentClickedInput = '';
		}

		// if (this.isStaticFilterChanged) {
		// 	this.currentClickedInput = '';
		// 	setTimeout(() => {
		// 		this.resetIsStaticFilterChanged.emit();
		// 	});
		// }
		//for handlig undefined data of {queryParamsValues} when page reload and there is selected items
		if (this.searchData.answer?.length) {
			this.queryParamsValues = this.searchData.answer;
		}

		this.updateFilterFieldsData();
	}

	dateUpdated($event: any): void {
		this.currentClickedInput = $event.input.key;
		this.updateRoute({ key: $event.input.key, value: yearMonthDay($event.event.date) });
	}

	dropDownUpdated($event: any): void {
		this.currentClickedInput = $event.event.input.key;
		this.updateRoute({ key: $event.event.input.key, value: $event.event.id ? $event.event.id : null });
	}

	// checkboxUpdated($event: any): void {
	// 	 const index = this.queryParamsValues.indexOf($event.event.targetValue)
	// 	 //this.queryParamsValues.push($event.event.targetValue)
	// 	if(index > -1){
	// 		this.queryParamsValues.splice(index, 1);
	// 		//$event.event.control.value.splice(index, $event.event.targetValue)
	// 	} else {
	// 		this.queryParamsValues.push($event.event.targetValue)
	// 	}
	// 	debugger
	// 	this.currentClickedInput = $event.event.input.key;
	// 	this.params[$event.event.input.key] = this.queryParamsValues
	// 	this.updateRoute(this.params)
	// 	this.updateRoute({
	// 		key: $event.event.input.key,
	// 		value: $event.event?.value ? $event.event?.value : $event.event.control.value,
	// 	});
	// }

	checkboxUpdated($event: any): void {
		// this.formGroup.valueChanges.subscribe(value => {
		// 	console.log('fetch data with new value', value);
		// });
		//this.formGroup.value[$event.event.input.key] = this.queryParamsValues
		this.currentClickedInput = $event.event.input.key;
		//const arr = $event.event.control.value;
		const clickedItemIndex = this.queryParamsValues.indexOf($event.event.targetValue);
		$event.input.answer = [];
		$event.input.value = [];
		if (!$event.event.value) {
			if (clickedItemIndex > -1) {
				this.queryParamsValues.splice(clickedItemIndex, 1);
			} else {
				//this.queryParamsValues.push(arr[arr.length - 1]);
				this.queryParamsValues.push($event.event.targetValue);
			}
			$event.event.control.value = this.queryParamsValues;
		} else {
			this.queryParamsValues.push($event.event.value);
		}
		$event.input.answer = this.queryParamsValues;
		$event.input.value = this.queryParamsValues;
		this.updateRoute({
			key: $event.event.input.key,
			value: $event.event.value ? $event.event.value : this.queryParamsValues,
		});
	}

	phoneUpdated($event: any): void {
		this.currentClickedInput = $event.event.input.key;
		this.updateRoute({
			key: $event.event.input.key,
			value: $event.event.control.value ? $event.event.control.value : null,
		});
	}

	sliderRangeUpdated($event: any, input: DynamicInput): void {
		this.currentClickedInput = input.key;
		this.updateRoute({
			key: '',
			value: {
				[input.key + '-from']: $event.from ? $event.from : SLIDER_INITIAL_VALUES.MIN,
				[input.key + '-to']: $event.to ? $event.to : SLIDER_INITIAL_VALUES.MAX,
			},
			type: this.queryKeyTypes.RANGE,
		});
	}

	textBoxUpdated($event: any): void {
		this.currentClickedInput = $event.input.key;
		this.updateRoute({
			key: $event.input.key,
			value: $event.event.control.value ? $event.event.control.value : null,
		});
	}

	updateRoute(query: { key: string; value?: any; type?: string }): void {
		this.dynamicFilterChanged.emit();
		const queryParamsValue = query.value;
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			//queryParams: {...query},
			queryParams:
				query.type === this.queryKeyTypes.RANGE ? { ...queryParamsValue } : { [query.key]: queryParamsValue },
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
	}

	updateFilterFieldsData(): void {
		this.dynamicFilterFields.forEach((field: DynamicInput) => {
			if (
				(field.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES ||
					field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST ||
					field.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES) &&
				this.currentClickedInput !== field.key
			) {
				field.type = field.config?.show_filter_as ? field.config?.show_filter_as : field.key;
				field.options = this.dynamicFilterService.getElasticFieldOptions({
					elasticData: this.searchData,
				});
				field.keyReference = Math.random();
			}
		});
	}

	getFilterFields(): any {
		this.dynamicFilterService.getFilterFields().subscribe((data: DynamicInput[]) => {
			this.formFieldKeys = data.map((field: DynamicInput) => {
				return field.key;
			});
			data.forEach((input: DynamicInput) => {
				input.label = `fields_list.${input.label}`;
				input.placeholder = `fields_list.${input.placeholder}`;
			});
			Object.entries(this.activatedRoute.snapshot.queryParams).forEach(([key, value]: [string, string]) => {
				const matchedField = data.find((field: DynamicInput) => {
					if (field.config?.show_filter_as === EXTENDED_INPUT_BUILDER_TYPES.SLIDER) {
						return field.key === key?.replace(/-from/g, '').replace(/-to/g, '');
					}
					return field.key === key;
				});
				if (matchedField) {
					matchedField.value = value;
					matchedField.answer =
						matchedField.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES && !Array.isArray(value)
							? [value]
							: (value as any);

					// handle dynamic slider
					if (matchedField.config?.show_filter_as === EXTENDED_INPUT_BUILDER_TYPES.SLIDER) {
						if (key?.endsWith('-from')) {
							matchedField.config = {
								...matchedField.config,
								min: value ? +value : 10000,
							};
						} else if (key?.endsWith('-to')) {
							matchedField.config = {
								...matchedField.config,
								max: value ? +value : 0,
							};
						}
					}
				}
			});

			if (!this.dynamicFilterFields.length) {
				this.dynamicFilterFields = data;
			}
		});
	}

	// ngOnChanges(): void {
	// 	// setTimeout(() => {
	// 	// 	console.log('this.formGroup', this.formGroup);
	// 	// }, 3000)

	// 	// if (this.reInitFilterCategoryList || !this.dynamicFilterFields.length) {
	// 	// 	this.getFilterFields();
	// 	// 	this.currentClickedInput = '';
	// 	// }

	// 	// if (this.isStaticFilterChanged) {
	// 	// 	this.currentClickedInput = '';
	// 	// 	setTimeout(() => {
	// 	// 		this.resetIsStaticFilterChanged.emit();
	// 	// 	});
	// 	// }
	// 	//this.getFilterFields();

	// 	//for handlig undefined data of {queryParamsValues} when page reload and there is selected items
	// 	if(this.searchData.answer?.length){
	// 		this.queryParamsValues = this.searchData.answer
	// 	}
	// 	this.updateStaticFilterFieldsData(this.searchData);
	// }

	// dateUpdated($event: any): void {
	// 	this.currentClickedInput = $event.input.key;
	// 	this.updateRoute({ key: $event.input.key, value: yearMonthDay($event.event.date) });
	// }

	// dropDownUpdated($event: any): void {
	// 	this.currentClickedInput = $event.event.input.key;
	// 	this.updateRoute({ key: $event.event.input.key, value: $event.event.id ? $event.event.id : null });
	// }

	// checkboxUpdated($event: any): void {
	// 	// this.formGroup.valueChanges.subscribe(value => {
	// 	// 	console.log('fetch data with new value', value);
	// 	// });
	// 	//this.formGroup.value[$event.event.input.key] = this.queryParamsValues

	// 	this.currentClickedInput = $event.event.input.key;
	// 	const arr = $event.event.control.value;
	// 	const clickedItemIndex = this.queryParamsValues.indexOf($event.event.targetValue);
	// 	$event.input.answer = [];
	// 	$event.input.value = [];
	// 	if (clickedItemIndex > -1) {
	// 		this.queryParamsValues.splice(clickedItemIndex, 1);
	// 	} else {
	// 		this.queryParamsValues.push(arr[arr.length - 1]);
	// 	}
	// 	$event.input.answer = this.queryParamsValues;
	// 	$event.input.value = this.queryParamsValues;
	// 	this.updateRoute({
	// 		key: $event.event.input.key,
	// 		value: this.queryParamsValues,
	// 	});
	// 	console.log(this.formGroup.value[$event.event.input.key]);

	// }

	// phoneUpdated($event: any): void {
	// 	this.currentClickedInput = $event.event.input.key;
	// 	this.updateRoute({
	// 		key: $event.event.input.key,
	// 		value: $event.event.control.value ? $event.event.control.value : null,
	// 	});
	// }

	// sliderRangeUpdated($event: any, input: DynamicInput): void {
	// 	console.log(this.formGroup);

	// 	this.currentClickedInput = input.key;
	// 	this.updateRoute({
	// 		key: '',
	// 		value: {
	// 			[input.key + '_from']: $event.from ? $event.from : SLIDER_INITIAL_VALUES.MIN,
	// 			[input.key + '_to']: $event.to ? $event.to : SLIDER_INITIAL_VALUES.MAX,
	// 		},
	// 		type: this.queryKeyTypes.RANGE,
	// 	});
	// }

	// textBoxUpdated($event: any): void {
	// 	this.currentClickedInput = $event.input.key;
	// 	this.updateRoute({
	// 		key: $event.input.key,
	// 		value: $event.event.control.value ? $event.event.control.value : null,
	// 	});
	// }

	// updateRoute(query: { key: string; value?: any; type?: string }): void {
	// 	this.dynamicFilterService.setLatestActiveFilter(query.key);
	// 	this.dynamicFilterChanged.emit();
	// 	const queryParamsValue = query.value;
	// 	this.router.navigate([], {
	// 		relativeTo: this.activatedRoute,
	// 		queryParams:
	// 			query.type === this.queryKeyTypes.RANGE ? { ...queryParamsValue } : { [query.key]: queryParamsValue },
	// 		queryParamsHandling: 'merge',
	// 		skipLocationChange: false,
	// 		replaceUrl: true,
	// 	});
	// }

	// updateStaticFilterFieldsData(field: DynamicInput): void {
	// 	if (field instanceof Array) {
	// 		field.forEach(input => {
	// 			input.type = input.config?.show_filter_as ? input.config?.show_filter_as : input.key;
	// 			input.options = this.dynamicFilterService.getElasticFieldOptions({
	// 				elasticData: this.searchData,
	// 			});
	// 			field.answer = field.answer;
	// 			input.keyReference = Math.random();
	// 			this.staticFilterFields.push(input);
	// 		});
	// 	}

	// 	field.type = field.config?.show_filter_as ? field.config?.show_filter_as : field.key;
	// 	field.options = this.dynamicFilterService.getElasticFieldOptions({
	// 		elasticData: this.searchData,
	// 	});
	// 	field.answer = field.answer;
	// 	field.keyReference = Math.random();
	// 	this.staticFilterFields.push(field);
	// }

	// updateDynamicFilterFieldsData(): void {
	// 	this.dynamicFilterFields.forEach((field: DynamicInput) => {
	// 		if (
	// 			(field.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES ||
	// 				field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST ||
	// 				field.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES) &&
	// 			this.currentClickedInput !== field.key
	// 		) {
	// 			field.type = field.config?.show_filter_as ? field.config?.show_filter_as : field.key;
	// 			field.options = this.dynamicFilterService.getElasticFieldOptions({
	// 				elasticData: this.searchData,
	// 			});
	// 			field.keyReference = Math.random();
	// 		}
	// 	});
	// }

	// getFilterFields(): any {
	// 	this.dynamicFilterService.getFilterFields().subscribe((data: DynamicInput[]) => {
	// 		this.formFieldKeys = data.map((field: DynamicInput) => {
	// 			return field.key;
	// 		});
	// 		data.forEach((input: DynamicInput) => {
	// 			input.label = `fields_list.${input.label}`;
	// 			input.placeholder = `fields_list.${input.placeholder}`;
	// 		});
	// 		Object.entries(this.activatedRoute.snapshot.queryParams).forEach(([key, value]: [string, string]) => {
	// 			const matchedField = data.find((field: DynamicInput) => {
	// 				if (field.config?.show_filter_as === EXTENDED_INPUT_BUILDER_TYPES.SLIDER) {
	// 					return field.key === key?.replace(/-from/g, '').replace(/-to/g, '');
	// 				}
	// 				return field.key === key;
	// 			});
	// 			if (matchedField) {
	// 				matchedField.value = value;
	// 				matchedField.answer =
	// 					matchedField.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES && !Array.isArray(value)
	// 						? [value]
	// 						: (value as any);

	// 				// handle dynamic slider
	// 				if (matchedField.config?.show_filter_as === EXTENDED_INPUT_BUILDER_TYPES.SLIDER) {
	// 					if (key?.endsWith('-from')) {
	// 						matchedField.config = {
	// 							...matchedField.config,
	// 							min: value ? +value : 10000,
	// 						};
	// 					} else if (key?.endsWith('-to')) {
	// 						matchedField.config = {
	// 							...matchedField.config,
	// 							max: value ? +value : 0,
	// 						};
	// 					}
	// 				}
	// 			}
	// 		});
	// 		if (!this.dynamicFilterFields.length) {
	// 			this.dynamicFilterFields = data;
	// 		}
	// 	});
	// }
}
