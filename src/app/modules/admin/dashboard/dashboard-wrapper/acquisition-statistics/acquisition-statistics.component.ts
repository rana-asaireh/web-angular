import { Component, OnInit } from '@angular/core';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';

@Component({
	selector: 'hyr-acquisition-statistics',
	templateUrl: './acquisition-statistics.component.html',
	styleUrls: ['./acquisition-statistics.component.scss'],
})
export class AcquisitionStatisticsComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	formGroup: FormGroup = new FormGroup({});
	country: InputBase<string> = new Dropdown({
		key: 'country',
		label: 'dashboard.country_v2',
	});
	project: InputBase<string> = new Dropdown({
		key: 'project',
		label: 'dashboard.project',
	});
	function: InputBase<string> = new Dropdown({
		key: 'function',
		label: 'dashboard.function',
	});
	position = new Dropdown({
		key: 'date_from',
		label: 'dashboard.position',
		placeholder: 'dashboard.position',
	});

	ngOnInit(): void {
		this.initializeForm();
	}

	initializeForm(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.country,
			this.project,
			this.function,
			this.position,
		]);
	}
}
