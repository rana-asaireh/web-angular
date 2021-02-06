import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Counter } from 'src/app/shared/components/form-inputs/components/counter/counter';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { OrgStructure } from 'src/app/shared/models/org-structure';
import { User } from 'src/app/shared/models/user.model';

@Component({
	selector: 'hyr-offer-requisition-submit-form',
	templateUrl: './offer-requisition-submit-form.component.html',
	styleUrls: ['./offer-requisition-submit-form.component.scss'],
})
export class OfferRequisitionSubmitFormComponent implements OnChanges {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() users = [];
	@Input() currentOfferRequisition = {};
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
		key: 'approvers',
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

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private ref: ChangeDetectorRef,
	) {}

	ngOnChanges(): void {
		this.formGroup.addControl('orgLevelsCounter', this.inputsGenerator.generateFormControl(this.orgLevelsCounter));
		this.approvers.options = this.users.map((user: User, index: number) => {
			return {
				id: index,
				key: user._id,
				value: user.first_name,
			};
		});

		this.formGroup.addControl(
			'levels',
			new FormArray([
				new FormGroup({
					approvers: this.inputsGenerator.generateFormControl(this.approvers),
				}),
			]),
		);

		this.formGroup.addControl('org_structure', new FormControl(true));
		this.populateOrgStructureFormData();
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	// build and populate update form with data
	populateOrgStructureFormData(): void {
		this.ref.detectChanges();

		console.log(this.formGroup);
		this.formGroup = this.fb.group({
			orgLevelsCounter: this.inputsGenerator.generateFormControl(this.orgLevelsCounter),

			levels: this.fb.array([
				new FormGroup({
					approvers: this.inputsGenerator.generateFormControl(this.approvers),
				}),
			]),
		});
	}

	addLevel(): void {
		this.levels.push(
			new FormGroup({
				approvers: this.inputsGenerator.generateFormControl(this.approvers),
			}),
		);
		this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
	}

	removeLastLevel(): void {
		this.levels.removeAt(this.levels.length - 1);
	}

	onSubmit(): void {
		console.log(this.formGroup);
		this.formGroup.value.levels.map((level: any, index: number) => {
			level.order = index + 1;
		});
		this.formGroup.value.main = false;
		this.formSubmitted.emit(this.formGroup.value);
	}
}
