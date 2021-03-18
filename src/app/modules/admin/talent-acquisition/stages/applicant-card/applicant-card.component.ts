import { Component, Input, OnInit } from '@angular/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-applicant-card',
	templateUrl: './applicant-card.component.html',
	styleUrls: ['./applicant-card.component.scss'],
})
export class ApplicantCardComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	@Input() applicantData!: Applicant;
	@Input() defaultCurrency = '';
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

	ngOnInit(): void {
		this.formGroup.addControl('selectApplicant', this.inputsGenerator.generateFormControl(this.selectApplicant));
	}
}
