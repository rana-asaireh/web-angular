import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { DropdownListService } from 'src/app/modules/admin/dropdown-values/dropdown-list/dropdown-list.service';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { Dropdown } from '../form-inputs/components/dropdown/dropdown';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';
import { isNotNullable, isObjectId } from '@shared/utilities/object';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, REJECTION_REASON } from '@shared/constants/inputs';
import { formInputSize } from '@shared/models/form-input.model';
import { DynamicInputOptionsService } from '../../services/dynamic-input-options/dynamic-input-options.service';
import { DROPDOWN_VALUES_FUNCTIONS, DROPDOWN_VALUES_KEY_BY_ID } from '@shared/constants/dynamic-input-options';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

@Component({
	selector: 'hyr-dropdown-values-renderer',
	templateUrl: './dropdown-values-renderer.component.html',
	styleUrls: ['./dropdown-values-renderer.component.scss'],
})
export class DropdownValuesRendererComponent implements OnInit, OnChanges, OnDestroy {
	@Input() form: FormGroup | null = null;
	@Input() dropdownKey: DROPDOWN_VALUES | string | null = null;
	// DROPDOWN_VALUES_SECTION_TYPES
	@Input() dropdownType = DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER;
	// this is used for loading cities and universities when a country is selected
	@Input() selectedCountry = '';
	@Input() keyReference: number | undefined;
	@Input() isApiCallDisabled = false;
	@Input() inputSchema: InputBase = {
		value: '',
		controlType: '',
		key: '',
		label: '',
		placeholder: '',
		validation: {},
		type: '',
		options: [],
		config: {
			isDisabled: false,
		},
		schemaConfig: {},
	};
	@Input() optionsExist = false;
	@Input() size: formInputSize = 'md';
	@Output() dropDownChanged: EventEmitter<any> = new EventEmitter();
	@Output() dropDownCleared: EventEmitter<any> = new EventEmitter();
	@Output() dropdownScrolledToEnd = new EventEmitter();
	@Output() dropdownValueAssignedOnLoad: EventEmitter<any> = new EventEmitter();
	fieldSchema!: Dropdown<{}>;
	formattedResponseData: any;
	hasTranslations = true;
	checkValueExistsOnChange = false;
	formListenerSubscription?: Subscription;

	constructor(
		private listService: ListService,
		private dropdownListService: DropdownListService,
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private translateService: TranslateService,
		private dynamicInputOptionsService: DynamicInputOptionsService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.initControl();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (
			changes.selectedCountry &&
			this.fieldSchema &&
			(this.dropdownKey === DROPDOWN_VALUES.CITIES || this.dropdownKey === DROPDOWN_VALUES.UNIVERSITIES)
		) {
			if (this.selectedCountry) {
				// load cities/universities on country change
				this.form?.get(this.fieldSchema.key)?.reset();
				this.loadList();
			} else {
				// clear options on country clear
				this.fieldSchema.options = [];
			}
			this.form?.get(this.fieldSchema.key)?.reset();
		}
		this.initControl();

		// update if its affected field for other dependency field
		if (changes.keyReference && changes.keyReference.currentValue !== changes.keyReference.previousValue) {
			this.fieldSchema = {
				...new Dropdown({
					...this.inputSchema,
					options: this.fieldSchema ? this.fieldSchema.options : [],
				}),
			};
			if (
				((this.dropdownKey === DROPDOWN_VALUES.CITIES || this.dropdownKey === DROPDOWN_VALUES.UNIVERSITIES) &&
					this.selectedCountry) ||
				(this.dropdownKey !== DROPDOWN_VALUES.CITIES && this.dropdownKey !== DROPDOWN_VALUES.UNIVERSITIES)
			) {
				this.loadList();
			}
		}
	}

	initControl(): void {
		// define once
		if (this.form && this.dropdownKey && this.dropdownType && !this.fieldSchema) {
			this.fieldSchema = new Dropdown({
				...this.inputSchema,
				...(!this.inputSchema?.options?.length && { options: [] }),
			});
			if (this.getDropdownControl) {
				this.form.removeControl(this.fieldSchema.key);
			}
			this.form.addControl(this.fieldSchema.key, this.inputsGenerator.generateFormControl(this.fieldSchema));
			if (this.dropdownKey && !this.optionsExist) {
				this.loadList();
			}

			if (this.optionsExist) {
				this.checkValueExistsOnChange = true;
			}
			// this is necessary when the value changes because of a setValue() pr patchValue() call
			this.formListenerSubscription = this.form.get(this.fieldSchema.key)?.valueChanges.subscribe(value => {
				// check for the option if it in the first 10 items, else load its details from backend and add it to the list
				if (value && this.checkValueExistsOnChange) {
					this.checkIfCurrentValueExist(value);
				}
			});
		}
	}

	get getDropdownControl(): FormControl {
		return this.form?.controls[this.fieldSchema.key] as FormControl;
	}

	loadList(term: string = ''): void {
		// for nationalities populate the countries as options
		if (this.dropdownKey === DROPDOWN_VALUES.NATIONALITIES) {
			this.dropdownKey = DROPDOWN_VALUES.COUNTRIES;
		}
		if (this.dropdownKey && !this.isApiCallDisabled) {
			if (
				this.dropdownType === DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE ||
				!this.checkIfPredefinedSystemOrDropdownValues()
			) {
				this.dropdownListService.getList(this.dropdownKey, { name: term }, true).subscribe(data => {
					this.setupDropDownOptions(data.docs);
				});
			} else if (DROPDOWN_VALUES_FUNCTIONS?.[this.dropdownKey]) {
				const schemaConfig = this.inputSchema?.schemaConfig;
				const {
					[this.inputSchema.key]: removedCurrentKey,
					page: removedPageKey = 1,
					...queryParamsWithoutUnneededKeys
				} = schemaConfig?.includeUrlQueryParams ? this.route.snapshot.queryParams : {};
				const params = {
					...(schemaConfig?.customDropdownSearchKey
						? { [schemaConfig?.customDropdownSearchKey]: term }
						: { term }),
					...queryParamsWithoutUnneededKeys,
					...(schemaConfig?.defaultParams ? schemaConfig.defaultParams : {}),
				};
				this.dynamicInputOptionsService[DROPDOWN_VALUES_FUNCTIONS?.[this.dropdownKey]]({
					params,
				}).subscribe((data: any) => {
					this.setupDropDownOptions(data.docs);
				});
			} else if (this.dropdownKey) {
				const isCityOrUniversity =
					this.dropdownKey === DROPDOWN_VALUES.CITIES || this.dropdownKey === DROPDOWN_VALUES.UNIVERSITIES;
				if (isCityOrUniversity && !this.selectedCountry) {
					if (isObjectId(this.form?.value[this.fieldSchema.key])) {
						this.checkIfCurrentValueExist();
					}
					return;
				}
				const options = {
					name: term,
					...(isCityOrUniversity && {
						selectedCountry: this.selectedCountry,
					}),
					...(this.dropdownKey === DROPDOWN_VALUES.AGE_GROUPS && { sort: 'min:asc' }),
					...(this.dropdownKey === REJECTION_REASON ||
					this.dropdownType === DROPDOWN_VALUES_SECTION_TYPES.EMPLOYER
						? { sort: 'order:asc' }
						: {}),
					...(this.dropdownKey === DROPDOWN_VALUES.SKILLS && term && { sort: '_score:desc' }),
					...(this.dropdownKey === DROPDOWN_VALUES.GENDERS && { sort: 'created_at:desc' }),
				};
				this.listService
					.getList(apiPaths.admin.dropdownValues[this.dropdownKey], options, this.dropdownType)
					.subscribe(data => {
						this.setupDropDownOptions(data.docs);
					});
			}
		}
	}

	setupDropDownOptions(responseData: any[]): void {
		this.formattedResponseData = responseData;

		// if there is orderMaxLimit then limit the list to the max of this order
		if (this.inputSchema.config?.orderMaxLimit) {
			this.formattedResponseData = responseData?.filter((item: any) => {
				return item.order <= this.inputSchema.config?.orderMaxLimit;
			});
		}

		if (!this.fieldSchema.options) {
			this.fieldSchema.options = [];
		}

		this.fieldSchema.options?.splice(
			0,
			this.fieldSchema.options.length,
			...this.formattedResponseData?.map((option: any, index: number) => {
				return {
					id: index,
					key: option._id,
					value: option?.[this.dropdownType] || option.name,
					...(isNotNullable(option?.order) && { order: option?.order }),
				};
			}),
		);
		this.fieldSchema.options = this.fieldSchema.options.sort((item1: any, item2: any) => {
			if (typeof item1.order !== 'undefined' && typeof item2.order !== 'undefined') {
				return item1.order - item2.order;
			}
			return 0;
		});
		// Needed for ng-select to update option values
		this.fieldSchema.options = [...this.fieldSchema.options];
		// check for the option if it in the first 10 items, else load its details from backend and add it to the list
		this.checkIfCurrentValueExist();
		this.ref.detectChanges();
	}

	checkIfCurrentValueExist(value?: any): void {
		const valueToLookFor = this.form?.value[this.fieldSchema.key] || value;
		if (valueToLookFor) {
			if (valueToLookFor instanceof Array) {
				(valueToLookFor as string[]).forEach(singleValue => {
					const currentOption = this.fieldSchema.options?.find(option => {
						if (this.form) {
							return option.key === singleValue;
						}
						return false;
					});
					if (isObjectId(singleValue)) {
						this.checkIfSingleOptionExists(currentOption, singleValue);
					}
				});
			} else {
				const currentOption = this.fieldSchema.options?.find(option => {
					if (this.form) {
						return option.key === valueToLookFor;
					}
					return false;
				});
				if (isObjectId(valueToLookFor)) {
					this.checkIfSingleOptionExists(currentOption, valueToLookFor);
				}
			}
		} else {
			// allow after the first check
			this.checkValueExistsOnChange = true;
		}
	}

	checkIfPredefinedSystemOrDropdownValues(): boolean {
		if (this.dropdownKey) {
			const predefinedDropdownValues = apiPaths.admin.dropdownValues[this.dropdownKey];
			const predefinedSystemDropdowns = DROPDOWN_VALUES_FUNCTIONS?.[this.dropdownKey];
			return predefinedDropdownValues || predefinedSystemDropdowns;
		}
		return false;
	}

	checkIfSingleOptionExists(currentOption: any, valueToLookFor: string): void {
		if (!currentOption && this.form && this.dropdownKey) {
			if (
				this.dropdownType === DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE ||
				!this.checkIfPredefinedSystemOrDropdownValues()
			) {
				this.dropdownListService.getItem(valueToLookFor, this.dropdownKey).subscribe(data => {
					this.fieldSchema.options?.unshift({
						id: this.fieldSchema.options.length,
						key: data._id,
						value: data.translations[this.translateService.currentLang.toUpperCase()]?.name,
					});
					this.ref.detectChanges();
					// allow after the first check
					this.checkValueExistsOnChange = true;
				});
			} else if (DROPDOWN_VALUES_KEY_BY_ID[this.dropdownKey]) {
				this.dynamicInputOptionsService[DROPDOWN_VALUES_KEY_BY_ID[this.dropdownKey]]({
					id: valueToLookFor,
				}).subscribe((data: any) => {
					this.fieldSchema.options?.unshift({
						id: this.fieldSchema.options.length,
						key: data._id,
						value: data.name,
					});
					this.ref.detectChanges();
				});
			} else {
				this.listService
					.getItem(
						apiPaths.admin.dropdownValues[this.dropdownKey],
						valueToLookFor,
						this.dropdownType,
						!!this.inputSchema.config?.withDeleted,
					)
					.subscribe(data => {
						this.fieldSchema.options?.unshift({
							id: this.fieldSchema.options.length,
							key: data._id,
							value: data[this.dropdownType],
						});
						this.ref.detectChanges();
						// allow after the first check
						this.checkValueExistsOnChange = true;
					});
			}
		} else if (currentOption) {
			// allow after the first check
			this.checkValueExistsOnChange = true;
		}
	}

	ngOnDestroy(): void {
		this.formListenerSubscription?.unsubscribe();
	}
}
