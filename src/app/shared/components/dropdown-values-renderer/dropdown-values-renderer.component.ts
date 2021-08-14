import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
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
export class DropdownValuesRendererComponent implements OnInit {
	@Input() form: FormGroup | null = null;
	@Input() dropdownKey: DROPDOWN_VALUES | null = null;
	// DROPDOWN_VALUES_SECTION_TYPES
	@Input() dropdownType = '';
	@Input() country = '';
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
	fieldSchema!: Dropdown<{}>;

	constructor(
		private listService: ListService,
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.initControl();
	}

	initControl(): void {
		if (this.form && this.dropdownKey && this.dropdownType && !this.fieldSchema) {
			this.fieldSchema = new Dropdown({
				...this.inputSchema,
				options: [],
			});
			if (this.getDropdownControl) {
				this.form.removeControl(this.fieldSchema.key);
			}
			this.form.addControl(this.fieldSchema.key, this.inputsGenerator.generateFormControl(this.fieldSchema));
			this.loadList();
		}
	}

	get getDropdownControl(): FormControl {
		return this.form?.controls[this.fieldSchema.key] as FormControl;
	}

	loadList(term: string = ''): void {
		if (this.dropdownKey) {
			this.listService
				.getList(apiPaths.admin.dropdownValues[this.dropdownKey], { name: term }, this.dropdownType)
				.subscribe(data => {
					this.setupDropDownOptions(data.docs);
				});
		}
	}

	setupDropDownOptions(responseData: any[]): void {
		this.fieldSchema.options?.splice(
			0,
			this.fieldSchema.options.length,
			...responseData?.map((option: any, index: number) => {
				return {
					id: index,
					key: option._id,
					value: option.job_post || option.job_seeker || option.name,
				};
			}),
		);
		this.ref.detectChanges();
	}

	// on list cleared  reset the search items list
	dropDownCleared(): void {}
}
