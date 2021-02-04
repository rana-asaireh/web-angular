import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	ViewChild,
} from '@angular/core';
import { FormGroup, NgForm, Validators } from '@angular/forms';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { ScaleLevel, ScaleUnit } from 'src/app/shared/models/salary-scale';

@Component({
	selector: 'hyr-salary-scale-units-submit-form',
	templateUrl: './salary-scale-units-submit-form.component.html',
	styleUrls: ['./salary-scale-units-submit-form.component.scss'],
})
export class SalaryScaleUnitsSubmitFormComponent implements OnInit, AfterViewInit {
	@Input() levels: any[] = [];
	@Input() units: any[] = [];
	@Input() selectedUnit: any;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() formCreated = new EventEmitter<NgForm | null>();
	@ViewChild('f') formReference: NgForm | null = null;

	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.modal_name_label',
		placeholder: 'settings.offer_settings.modal_name_placeholder',
		validation: {
			required: true,
		},
	});
	levelsInput: InputBase<string> = new Dropdown({
		key: 'level',
		label: 'settings.offer_settings.modal_level_label',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: false,
		},
	});
	parentInput: InputBase<string> = new Dropdown({
		key: 'parent',
		label: 'settings.offer_settings.modal_parent_label',
		validation: {
			required: false,
		},
		config: {
			isReadOnly: true,
		},
	});
	constructor(private inputsGenerator: InputsGeneratorService, private ref: ChangeDetectorRef) {}

	ngOnInit(): void {
		const levels = this.levels?.map((level: ScaleLevel, index: number) => {
			return {
				id: index,
				key: level._id,
				value: level.name,
			};
		});
		this.levelsInput.options = levels;
		this.formGroup = this.inputsGenerator.generateFormGroup([this.name, this.levelsInput, this.parentInput]);
		if (this.selectedUnit) {
			this.ref.detectChanges();
			const selectedLevel: ScaleLevel = this.levels?.filter(
				(level: ScaleLevel) => this.selectedUnit.level._id === level._id,
			)[0];
			const units = this.units
				?.filter((unit: ScaleUnit) => {
					if (unit && unit.level && unit.level.order && selectedLevel && selectedLevel.order) {
						return unit.level.order === selectedLevel.order - 1;
					} else {
						return false;
					}
				})
				.map((unit: ScaleUnit, index: number) => {
					return {
						id: index,
						key: unit._id,
						value: unit.name,
					};
				});
			this.parentInput.options = units;
			if (this.selectedUnit.parent) {
				if (this.parentInput.config) {
					this.parentInput.config.isReadOnly = false;
				}
			}

			this.formGroup.patchValue({
				name: this.selectedUnit.name,
				parent: this.selectedUnit?.parent || null,
				level: this.selectedUnit.level._id,
			});
		}
	}
	onSubmit(): void {}
	changed(event: any): void {
		const selectedLevel: ScaleLevel = this.levels?.filter((level: ScaleLevel) => event === level._id)[0];
		const units = this.units
			?.filter((unit: ScaleUnit) => {
				if (unit && unit.level && unit.level.order && selectedLevel && selectedLevel.order) {
					return unit.level.order === selectedLevel.order - 1;
				} else {
					return false;
				}
			})
			.map((unit: ScaleUnit, index: number) => {
				return {
					id: index,
					key: unit._id,
					value: unit.name,
				};
			});
		if (units && units.length) {
			this.formGroup?.get('parent')?.setValidators([Validators.required]);
			if (this.parentInput.config) {
				this.parentInput.config.isReadOnly = false;
			}
		} else {
			this.formGroup?.get('parent')?.clearValidators();
			if (this.parentInput.config) {
				this.parentInput.config.isReadOnly = true;
			}
		}
		this.formGroup?.get('parent')?.patchValue(null);

		this.parentInput.options = units;
		if (this.parentInput.validation && this.parentInput.validation.required) {
			this.parentInput.validation.required = units?.length ? true : false;
		}
	}
	ngAfterViewInit(): void {
		this.formCreated.emit(this.formReference);
	}
}
