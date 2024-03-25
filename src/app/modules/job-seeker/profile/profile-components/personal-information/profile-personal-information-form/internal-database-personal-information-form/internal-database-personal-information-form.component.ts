import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { List } from '@shared/models/dropdown-values.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';
import { generateDateObject } from '@shared/utilities/dates';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { NAME_REGEX } from '@shared/constants/regex';

@Component({
	selector: 'hyr-internal-database-personal-information-form',
	templateUrl: './internal-database-personal-information-form.component.html',
	styleUrls: ['./internal-database-personal-information-form.component.scss'],
})
export class InternalDatabasePersonalInformationFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() profile!: Profile;
	@Input() nationalitiesList!: List;

	employeeEmail = new TextBox({
		key: 'employee_email',
		type: 'email',
		label: 'job_seeker.second_email',
	});
	middleName = new TextBox({
		key: 'middle_name',
		label: 'job_seeker.middle_name',
		config: {
			custom_hint: 'job_seeker.name_hint',
		},
		validation: { pattern: NAME_REGEX, min: 2, max: 50 },
	});
	secondNationality: DynamicInput = {
		key: 'second_nationality',
		label: 'job_seeker.second_nationality',
		placeholder: 'others.shared.select.placeholder',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		validations: {
			exists: false,
		},
		options: [],
		dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		dropdown_values_options_exist: true,
	};
	homeNumber = new PhoneInput({
		key: 'home_number',
		label: 'job_seeker.home_number',
	});
	nationalSecurityId = new TextBox({
		key: 'national_security_id',
		label: 'job_seeker.national_security_id',
	});
	joiningDate = new Datepicker({
		key: 'joining_date',
		label: 'job_seeker.joining_date',
		config: {
			defaultEmpty: true,
		},
	});

	constructor(private inputGeneratorService: InputsGeneratorService, private ref: ChangeDetectorRef) {}

	ngOnInit(): void {
		this.fillSecondNationalityOptions(this.nationalitiesList);
		this.addControlsToForm();
		this.fillFormValues();
	}

	addControlsToForm(): void {
		this.formGroup.addControl(
			this.employeeEmail.key,
			this.inputGeneratorService.generateFormControl(this.employeeEmail),
		);
		this.formGroup.addControl(this.middleName.key, this.inputGeneratorService.generateFormControl(this.middleName));
		this.formGroup.addControl(this.homeNumber.key, this.inputGeneratorService.generateFormControl(this.homeNumber));
		this.formGroup.addControl(
			this.nationalSecurityId.key,
			this.inputGeneratorService.generateFormControl(this.nationalSecurityId),
		);
		this.formGroup.addControl(
			this.joiningDate.key,
			this.inputGeneratorService.generateFormControl(this.joiningDate),
		);
	}

	fillFormValues(): void {
		this.ref.detectChanges();
		this.formGroup.patchValue({
			employee_email: this.profile.internal_database_fields?.additional_info?.employee_email,
			middle_name: this.profile.middle_name,
			second_nationality: this.profile.second_nationality?._id,
			home_number: this.profile.home_number,
			national_security_id: this.profile.internal_database_fields?.additional_info?.national_security_id,
			joining_date: this.profile.joining_date ? generateDateObject(this.profile.joining_date, true) : null,
		});
	}

	fillSecondNationalityOptions(nationalitiesList: List): void {
		this.secondNationality.options = nationalitiesList.docs.map(nationality => {
			return {
				_id: nationality._id,
				option: nationality.job_seeker || nationality.job_post,
			};
		});
		this.secondNationality = { ...this.secondNationality };
	}
}
