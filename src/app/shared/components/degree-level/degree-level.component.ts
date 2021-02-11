import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { InputBase } from '../form-inputs/input-base';
import { Radio } from '../form-inputs/components/radio/radio';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-degree-level',
	templateUrl: './degree-level.component.html',
	styleUrls: ['./degree-level.component.scss'],
})
export class DegreeLevelComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() groupIndex = null;
	degree: InputBase<string | boolean> = new Radio({
		key: 'degree',
		value: 'beginner',
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
		},
	});
	degreesValues = ['beginner', 'intermediate', 'expert'];
	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {}

	get degreeControl(): FormGroup {
		return this.formGroup.get('degree') as FormGroup;
	}

	ngOnChanges(): void {
		this.formGroup.addControl('degree', this.inputsGenerator.generateFormControl(this.degree));
	}

	// get bar value based on selected  degree
	getValue(currentDegree: string, selectedDegree: string | boolean): number {
		let barValue = 0;

		if (selectedDegree === 'expert') {
			barValue = 100;
		}

		if (selectedDegree === 'intermediate' && currentDegree !== 'expert') {
			barValue = 100;
		}

		if (selectedDegree === 'beginner' && currentDegree !== 'intermediate' && currentDegree !== 'expert') {
			barValue = 100;
		}

		return barValue;
	}

	updateDegree($event: any): void {
		this.degreeControl.patchValue($event.value);
		this.degree.value = $event.value;
	}
}
