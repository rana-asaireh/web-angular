import { Component, Input, OnInit } from '@angular/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-candidate-card',
	templateUrl: './candidate-card.component.html',
	styleUrls: ['./candidate-card.component.scss'],
})
export class CandidateCardComponent implements OnInit {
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
	actions = ['rate_applicant', 'add_to_folder', 'short_to_job', 'show_applicant_cv', 'add_tag'];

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
			},
			level: 'intermediate',
		},
	];

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.formGroup.addControl('selectApplicant', this.inputsGenerator.generateFormControl(this.selectApplicant));
	}
}
