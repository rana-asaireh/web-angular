import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { Dropdown } from '../form-inputs/components/dropdown/dropdown';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-dropdown-values-renderer',
	templateUrl: './dropdown-values-renderer.component.html',
	styleUrls: ['./dropdown-values-renderer.component.scss'],
})
export class DropdownValuesRendererComponent implements OnInit, OnChanges {
	@Input() form: FormGroup | null = null;
	@Input() dropdownKey: DROPDOWN_VALUES | null = null;
	// DROPDOWN_VALUES_SECTION_TYPES
	@Input() dropdownType = '';
	// this is used for loading cities and universities when a country is selected
	@Input() selectedCountry = '';
	@Input() keyReference: number | undefined;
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
	};
	@Output() dropDownChanged: EventEmitter<any> = new EventEmitter();
	@Output() dropDownCleared: EventEmitter<any> = new EventEmitter();
	fieldSchema!: Dropdown<{}>;
	formattedResponseData: any;

	constructor(
		private listService: ListService,
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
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

			if (this.inputSchema.config?.orderMaxLimit) {
				// limit options to the max order in case there a limit order config
				this.fieldSchema.options = this.formattedResponseData
					?.filter((item: any) => {
						return item.order <= this.inputSchema.config?.orderMaxLimit;
					})
					.map((option: any, index: number) => {
						return {
							id: index,
							key: option._id,
							value: option.job_post || option.job_seeker || option.name,
						};
					});
			}
		}
	}

	initControl(): void {
		// define once
		if (this.form && this.dropdownKey && this.dropdownType && !this.fieldSchema) {
			this.fieldSchema = new Dropdown({
				...this.inputSchema,
				options: [],
			});
			if (this.getDropdownControl) {
				this.form.removeControl(this.fieldSchema.key);
			}
			this.form.addControl(this.fieldSchema.key, this.inputsGenerator.generateFormControl(this.fieldSchema));
			if (
				this.selectedCountry ||
				(this.dropdownKey &&
					this.dropdownKey !== DROPDOWN_VALUES.CITIES &&
					this.dropdownKey !== DROPDOWN_VALUES.UNIVERSITIES)
			) {
				this.loadList();
			}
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
		if (this.dropdownKey) {
			const options = {
				name: term,
				...((this.dropdownKey === DROPDOWN_VALUES.CITIES ||
					this.dropdownKey === DROPDOWN_VALUES.UNIVERSITIES) && { selectedCountry: this.selectedCountry }),
			};
			this.listService
				.getList(apiPaths.admin.dropdownValues[this.dropdownKey], options, this.dropdownType)
				.subscribe(data => {
					this.setupDropDownOptions(data.docs);
				});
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

		this.fieldSchema.options?.splice(
			0,
			this.fieldSchema.options.length,
			...this.formattedResponseData?.map((option: any, index: number) => {
				return {
					id: index,
					key: option._id,
					value: option.job_post || option.job_seeker || option.name,
				};
			}),
		);

		// check for the option if it in the first 10 items, else load its details from backend and add it to the list
		this.checkIfCurrentValueExist();
		this.ref.detectChanges();
	}

	checkIfCurrentValueExist(): void {
		if (this.form?.value[this.fieldSchema.key]) {
			const currentOption = this.fieldSchema.options?.find(option => {
				if (this.form) {
					return option.key === this.form.value[this.fieldSchema.key];
				}
				return false;
			});
			if (!currentOption && this.form && this.dropdownKey) {
				this.listService
					.getItem(
						apiPaths.admin.dropdownValues[this.dropdownKey],
						this.form.value[this.fieldSchema.key],
						this.dropdownType,
					)
					.subscribe(data => {
						this.fieldSchema.options?.unshift({
							id: this.fieldSchema.options.length,
							key: data._id,
							value: data[this.dropdownType],
						});
					});
			}
		}
	}
}
