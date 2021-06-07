import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-advanced-search',
	templateUrl: './advanced-search.component.html',
	styleUrls: ['./advanced-search.component.scss'],
})
export class AdvancedSearchComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	formGroup: FormGroup = new FormGroup({});
	jobType: InputBase<string> = new Dropdown({
		key: 'job_type',
		label: 'dashboard.job_type',
	});
	jobStatus: InputBase<string> = new Dropdown({
		key: 'job_status',
		label: 'dashboard.job_status',
	});
	byUser: InputBase<string> = new Dropdown({
		key: 'by_user',
		label: 'dashboard.by_user',
	});
	dateFrom = new Datepicker({
		key: 'date_from',
		label: 'dashboard.job_posted',
		placeholder: 'dashboard.from',
		config: {
			defaultEmpty: true,
		},
	});
	dateTo = new Datepicker({
		key: 'date_to',
		label: '',
		placeholder: 'dashboard.to',
		validation: {},
		config: {
			defaultEmpty: true,
		},
	});
	ngOnInit(): void {
		this.initializeForm();
	}

	initializeForm(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.jobType,
			this.jobStatus,
			this.dateFrom,
			this.dateTo,
			this.byUser,
		]);
	}
}
