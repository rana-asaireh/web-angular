import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dependency, DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-input-dependency',
	templateUrl: './input-dependency.component.html',
	styleUrls: ['./input-dependency.component.scss'],
})
export class InputDependencyComponent implements OnInit, OnChanges {
	// TODO:: update values list when insert new option
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() inputValues: FormArray = new FormArray([]);
	@Input() selectedDropDownValue: DROPDOWN_VALUES | string | undefined;
	@Input() formFields: DynamicInput[] | undefined;
	@Input() inputDependencies: Dependency[] = [];
	@Input() selectedInputTypeValue: string | undefined;

	get dependencyArray(): FormArray {
		return this.formGroup.get('dependency') as FormArray;
	}

	constructor(private fb: FormBuilder) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			'dependency',
			this.fb.array(
				this.inputDependencies?.length
					? this.inputDependencies?.map((dependency: any) => {
							return new FormGroup({
								condition: new FormControl(dependency.condition),
								affected_field: new FormControl(dependency.affected_field),
								affected_field_value: new FormControl(dependency.affected_field_value),
								affecting_field_value: new FormControl(dependency.affecting_field_value),
								other_field_to_be_equaled: new FormControl(dependency.other_field_to_be_equaled),
								action: new FormControl(dependency.action),
							});
					  })
					: [],
			),
		);
	}

	ngOnChanges(changes: SimpleChanges): void {
		// reset dependencies when change input type or drop down value type
		if (
			typeof changes.selectedInputTypeValue?.currentValue !== 'undefined' &&
			typeof changes.selectedInputTypeValue?.previousValue !== 'undefined' &&
			changes.selectedInputTypeValue?.currentValue !== changes.selectedInputTypeValue?.previousValue
		) {
			this.clearDependencies();
		} else if (
			typeof changes.selectedDropDownValue?.currentValue !== 'undefined' &&
			typeof changes.selectedDropDownValue?.previousValue !== 'undefined' &&
			changes.selectedDropDownValue?.currentValue !== changes.selectedDropDownValue?.previousValue
		) {
			this.clearDependencies();
		}
	}

	clearDependencies(): void {
		this.dependencyArray?.clear();
		this.inputDependencies = [];
	}

	addDependency(): void {
		this.dependencyArray.push(
			this.fb.group({
				condition: new FormControl(null),
				affected_field: new FormControl(null),
				affected_field_value: new FormControl(null),
				affecting_field_value: new FormControl([]),
				other_field_to_be_equaled: new FormControl(null),
				action: new FormControl(null),
			}),
		);
	}

	removeDependency(index: number): void {
		this.inputDependencies.splice(index, 1);
		this.dependencyArray.removeAt(index);
	}
}
