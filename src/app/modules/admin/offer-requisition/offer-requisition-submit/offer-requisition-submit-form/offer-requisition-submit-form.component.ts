import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ALERT_TYPES } from 'src/app/shared/components/alert/alert.component';
import { Counter } from 'src/app/shared/components/form-inputs/components/counter/counter';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { OrgStructure } from 'src/app/shared/models/org-structure';

@Component({
	selector: 'hyr-offer-requisition-submit-form',
	templateUrl: './offer-requisition-submit-form.component.html',
	styleUrls: ['./offer-requisition-submit-form.component.scss'],
})
export class OfferRequisitionSubmitFormComponent implements OnChanges {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() alertType = ALERT_TYPES.SUCCESS;
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Input() successMsg = '';
	@Input() action = 'create';
	@Input() orgItemDetails: OrgStructure = {
		name: '',
		levels: [],
		_id: '',
	};

	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.org_structure.name_of_org_structure',
		placeholder: 'settings.org_structure.enter_org_name',
		validation: {
			required: true,
		},
	});
	orgLevelsCounter = new Counter({
		key: 'orgLevelsCounter',
		value: 1,
		label: 'Number of approvers',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: true,
		},
	});

	approvers: InputBase<string> = new Dropdown({
		key: 'name',
		label: '',
		value: '',
		placeholder: 'Level Name',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
			multiple: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	ngOnChanges(): void {
		this.formGroup.addControl('orgLevelsCounter', this.inputsGenerator.generateFormControl(this.orgLevelsCounter));

		// generate and populate update form when evaluationFormDetails available
		if (this.action === 'update') {
			this.populateOrgStructureFormData();
		} else {
			this.formGroup.addControl(
				'levels',
				new FormArray([
					new FormGroup({
						name: this.inputsGenerator.generateFormControl(this.approvers),
					}),
				]),
			);
		}
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	// build and populate update form with data
	populateOrgStructureFormData(): void {
		if (this.orgItemDetails.levels) {
			this.formGroup = this.fb.group({
				name: new FormControl(this.orgItemDetails.name),
				orgLevelsCounter: this.inputsGenerator.generateFormControl(this.orgLevelsCounter),
				levels: this.fb.array(
					this.orgItemDetails.levels.map(() => {
						return new FormGroup({
							name: this.inputsGenerator.generateFormControl(this.name),
						});
					}),
				),
			});

			this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
			this.levels.patchValue(this.orgItemDetails.levels);
		}
	}

	addLevel(): void {
		this.levels.push(
			new FormGroup({
				name: this.inputsGenerator.generateFormControl(this.approvers),
			}),
		);
		this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
	}

	removeLastLevel(): void {
		this.levels.removeAt(this.levels.length - 1);
	}

	onSubmit(): void {
		this.formGroup.value.levels.map((level: any, index: number) => {
			level.order = index + 1;
		});
		this.formGroup.value.main = false;
		// this.formSubmitted.emit(this.formGroup.value);
	}
}
