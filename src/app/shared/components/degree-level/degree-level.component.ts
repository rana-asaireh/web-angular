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
	@Input() groupIndex = '';
	level: InputBase<string | boolean> = new Radio({
		key: 'level',
		value: 'beginner',
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
		},
	});
	degreesValues = ['beginner', 'intermediate', 'expert'];
	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {}

	get levelControl(): FormGroup {
		return this.formGroup.get('level') as FormGroup;
	}

	ngOnChanges(): void {
		this.formGroup.addControl('level', this.inputsGenerator.generateFormControl(this.level));
	}

	// get bar value based on selected  degree
	getValue(currentDegree: string, selectedDegree: any): number {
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

	// updateDegree($event: any): void {
	// 	// this.degreeControl.patchValue($event.value);
	// 	// this.degree.value = $event.value;
	// }
}
