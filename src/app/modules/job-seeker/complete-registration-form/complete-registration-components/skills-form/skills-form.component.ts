import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { JobSeekerSkill } from '../../../../../shared/models/skills.model';

@Component({
	selector: 'hyr-skills-form',
	templateUrl: './skills-form.component.html',
	styleUrls: ['./skills-form.component.scss'],
})
export class SkillsFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() JobSeekerSkills: JobSeekerSkill[] = [
		{
			name: '',
			level: 'beginner',
		},
	];
	skillName: InputBase<string> = new TextBox({
		key: 'skillName',
		label: '',
		value: '',
		placeholder: 'job_seeker.skill_name',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	experienceDegree: InputBase<string> = new TextBox({
		key: 'experienceDegree',
		label: '',
		placeholder: '',
		validation: {
			required: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			'skills',
			this.fb.array(
				this.JobSeekerSkills.map(() => {
					return new FormGroup({
						name: this.inputsGenerator.generateFormControl(this.skillName),
					});
				}),
			),
		);
	}

	get skills(): FormArray {
		return this.formGroup.get('skills') as FormArray;
	}

	skillGroup(index: number): FormGroup {
		return this.skills.controls[index] as FormGroup;
	}

	addNewSkill(): void {
		if (this.skills.length < 5) {
			this.skills.push(
				new FormGroup({
					name: this.inputsGenerator.generateFormControl(this.skillName),
				}),
			);
		}
	}

	removeSkill(index: number): void {
		if (this.skills.length > 1) {
			this.skills.removeAt(index);
		}
	}
}
