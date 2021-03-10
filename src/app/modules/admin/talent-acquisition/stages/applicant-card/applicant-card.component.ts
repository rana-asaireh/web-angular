import { Component, Input, OnInit } from '@angular/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-applicant-card',
	templateUrl: './applicant-card.component.html',
	styleUrls: ['./applicant-card.component.scss'],
})
export class ApplicantCardComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	@Input() formGroup: FormGroup = new FormGroup({});
	selectApplicant = new Checkbox({
		key: 'selectApplicant',
		label: 'talent_acquisition.select',
		value: false,
		config: {
			hideTopLabel: true,
			classes: 'text-headings fs-14',
		},
	});

	// TODO:: will be removed when backend ready
	skills = [
		{
			_id: '6045b5e0a3e9c57bb6067646',
			skill: {
				job_post_enabled: true,
				job_seeker_enabled: true,
				_id: '6033bf1f67b37910938f3d3f',
				job_seeker: 'A-133',
				job_post: 'A-133',
				__v: 0,
				createdAt: '2021-02-22T14:26:42.093Z',
				updatedAt: '2021-02-22T14:26:42.093Z',
			},
			level: 'beginner',
		},
		{
			_id: '6045b5e0a3e9c57bb6067647',
			skill: {
				job_post_enabled: true,
				job_seeker_enabled: true,
				_id: '6033bf1f67b37910938f3d43',
				job_seeker: 'A/R analysis',
				job_post: 'A/R analysis',
				__v: 0,
				createdAt: '2021-02-22T14:26:42.093Z',
				updatedAt: '2021-02-22T14:26:42.093Z',
			},
			level: 'expert',
		},
		{
			_id: '6045b5e0a3e9c57bb6067648',
			skill: {
				job_post_enabled: true,
				job_seeker_enabled: true,
				_id: '6033bf1f67b37910938f3d3b',
				job_seeker: 'A + Certified',
				job_post: 'A + Certified',
				__v: 0,
				createdAt: '2021-02-22T14:26:42.093Z',
				updatedAt: '2021-02-22T14:26:42.093Z',
			},
			level: 'intermediate',
		},
	];

	ngOnInit(): void {
		this.formGroup.addControl('selectApplicant', this.inputsGenerator.generateFormControl(this.selectApplicant));
	}
}
