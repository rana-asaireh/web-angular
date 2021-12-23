import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES } from '@shared/constants';

@Component({
	selector: 'hyr-input-dependency',
	templateUrl: './input-dependency.component.html',
	styleUrls: ['./input-dependency.component.scss'],
})
export class InputDependencyComponent implements OnInit, OnChanges {
	// TODO:: update values list when insert new option
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() inputValues: FormArray = new FormArray([]);
	@Input() selectedDropDownValue: DROPDOWN_VALUES | undefined;
	@Input() formFields: DynamicInput[] | undefined;
	// TODO:: check why the id not send on update input
	// TODO:: types
	@Input() inputDependencies: any;
	@Input() selectedInputTypeValue: any;

	get dependencyArray(): FormArray {
		return this.formGroup.get('dependency') as FormArray;
	}
	// TODO:: prevent submitting if not all fields validated
	// TODO:: add option to hide compo
	constructor(private fb: FormBuilder) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			'dependency',
			this.fb.array(
				this.inputDependencies.map(() => {
					return new FormGroup({
						condition: new FormControl(''),
						affected_field: new FormControl(''),
						affecting_field_value: new FormControl([]),
						other_field_to_be_equaled: new FormControl(''),
						action: new FormControl(''),
					});
				}),
			),
		);
	}

	ngOnChanges(changes: SimpleChanges): void {
		// reset dependencies when change input type
		if (changes.selectedInputTypeValue?.currentValue !== changes.selectedInputTypeValue?.previousValue) {
			this.dependencyArray.clear();
			this.inputDependencies = [];
		}
	}

	addDependency(): void {
		this.dependencyArray.push(
			this.fb.group({
				condition: new FormControl(''),
				affected_field: new FormControl(''),
				affecting_field_value: new FormControl([]),
				other_field_to_be_equaled: new FormControl(''),
				action: new FormControl(''),
			}),
		);
	}
	removeDependency(index: number): void {
		this.inputDependencies.splice(index, 1);
		this.dependencyArray.removeAt(index);
	}
}
