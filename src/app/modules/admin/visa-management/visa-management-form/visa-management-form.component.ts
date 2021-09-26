import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { ListService } from '../../dropdown-values/list/list.service';

@Component({
	selector: 'hyr-visa-management-form',
	templateUrl: './visa-management-form.component.html',
	styleUrls: ['./visa-management-form.component.scss'],
})
export class VisaManagementFormComponent implements OnInit {
	form = new FormGroup({});
	today = new Date();
	visaNumber = new TextBox({
		key: 'visa_number',
		type: 'number',
		label: 'settings.visa_management.visa_number',
		validation: { required: true, min: 0 },
	});
	visaJob = new TextBox({
		key: 'visa_job',
		label: 'settings.visa_management.visa_job',
		validation: { required: true },
	});
	allowedNationality = new Dropdown({
		key: 'allowed_nationality',
		value: '',
		label: 'settings.visa_management.allowed_nationality',
		placeholder: 'settings.visa_management.allowed_nationality',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
		validation: {
			required: true,
		},
	});
	endDate = new Datepicker({
		key: 'end_date',
		value: {
			day: this.today.getDate() + 1,
			month: this.today.getMonth() + 1,
			year: this.today.getFullYear(),
		} as any,
		label: 'settings.visa_management.end_date',
		validation: {
			required: true,
		},
	});
	visaStatus = new Radio({
		key: 'visa_status',
		label: 'settings.visa_management.visa_status',
		config: {
			classes: 'align-items-baseline',
			values: [
				{
					value: true,
					label: '_used',
				},
				{
					value: false,
					label: '_unused',
				},
			],
		},
		validation: { required: true },
	});
	notes = new TextArea({
		key: 'notes',
		label: 'settings.visa_management.notes',
		config: {
			rows: 2,
		},
	});
	id = '';

	constructor(
		private route: ActivatedRoute,
		private location: Location,
		private inputGeneratorService: InputsGeneratorService,
		private listService: ListService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('id') as string;
		});
		this.initializeForm();
		this.loadNationalities();
	}

	initializeForm(): void {
		(this.endDate.validation || {}).min = {
			day: this.today.getDate() + 1,
			month: this.today.getMonth() + 1,
			year: this.today.getFullYear(),
		};
		this.form = this.inputGeneratorService.generateFormGroup([
			this.visaNumber,
			this.visaJob,
			this.allowedNationality,
			this.endDate,
			this.visaStatus,
			this.notes,
		]);
	}

	goBack(): void {
		this.location.back();
	}

	onSave(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
		}
	}

	loadNationalities(term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: term, exact_match: false },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe(response => {
				this.allowedNationality.options = populateDropDownItems(
					response.docs,
					DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
				);
			});
	}
}
