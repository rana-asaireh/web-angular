import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { OrgStructure } from '@shared/models/org-structure';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-submit-org-structure-form',
	templateUrl: './submit-org-structure-form.component.html',
	styleUrls: ['./submit-org-structure-form.component.scss'],
})
export class SubmitOrgStructureFormComponent implements OnInit, OnChanges {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() isLoading = false;
	@Input() action = 'create';
	@Input() orgItemDetails: OrgStructure = {
		name: '',
		levels: [],
		final_approvers: [],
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
		label: 'settings.org_structure.num_of_levels',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: true,
		},
	});

	levelName: InputBase<string> = new TextBox({
		key: 'name',
		label: '',
		value: '',
		placeholder: 'settings.org_structure.level_name',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private toastService: ToastService,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
		this.formGroup.addControl('orgLevelsCounter', this.inputsGenerator.generateFormControl(this.orgLevelsCounter));

		// generate and populate update form when org item details available
		if (this.action === 'update') {
			this.populateOrgStructureFormData();
		} else {
			this.formGroup.addControl(
				'levels',
				new FormArray([
					new FormGroup({
						name: this.inputsGenerator.generateFormControl(this.levelName),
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
				name: this.inputsGenerator.generateFormControl(this.levelName),
			}),
		);
		this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
	}

	removeLastLevel(): void {
		this.levels.removeAt(this.levels.length - 1);
		this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.levels.controls.length < 1) {
			this.toastService.show(this.translate.instant('settings.org_structure.at_least_one_level_required'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			return;
		}
		if (this.formGroup.valid) {
			this.formGroup.value.levels.map((level: any, index: number) => {
				level.order = index + 1;
				if (this.action === 'update') {
					level.id = this.orgItemDetails.levels.filter((item: any) => item.order === index + 1)[0]?._id;
				}
			});
			this.formGroup.value.main = false;
			this.formSubmitted.emit(this.formGroup.value);
		}
	}
}
