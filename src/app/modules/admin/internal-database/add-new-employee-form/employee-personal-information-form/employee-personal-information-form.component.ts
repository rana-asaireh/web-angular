import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-employee-personal-information-form',
	templateUrl: './employee-personal-information-form.component.html',
	styleUrls: ['./employee-personal-information-form.component.scss'],
})
export class EmployeePersonalInformationFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});

	nationalSecurityID = new TextBox({
		key: 'national_security_id',
		label: 'internal_database.national_security_id',
	});

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.form.addControl(
			this.nationalSecurityID.key,
			this.inputGeneratorService.generateFormControl(this.nationalSecurityID),
		);
	}
}
