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

	levels: InputBase<string | boolean> = new Radio({
		key: 'level',
		value: 'beginner',
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
			values: [
				{ value: 'beginner', label: 'beginner' },
				{ value: 'intermediate', label: 'intermediate' },
				{ value: 'expert', label: 'expert' },
			],
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {}

	get levelControl(): FormGroup {
		return this.formGroup.get('level') as FormGroup;
	}

	ngOnChanges(): void {
		this.formGroup.addControl('level', this.inputsGenerator.generateFormControl(this.levels));
		this.levelControl.patchValue(this.levelControl.value);
		console.log(this.formGroup.controls);
	}

	// get bar value based on selected  degree
	getValue(currentDegree: string): number {
		let barValue = 0;

		if (this.levelControl.value === 'expert') {
			barValue = 100;
		}

		if (this.levelControl.value === 'intermediate' && currentDegree !== 'expert') {
			barValue = 100;
		}

		if (this.levelControl.value === 'beginner' && currentDegree !== 'intermediate' && currentDegree !== 'expert') {
			barValue = 100;
		}

		return barValue;
	}
}
