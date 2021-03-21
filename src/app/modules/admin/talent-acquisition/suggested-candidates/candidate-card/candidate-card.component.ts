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

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.formGroup.addControl('selectApplicant', this.inputsGenerator.generateFormControl(this.selectApplicant));
	}
}
