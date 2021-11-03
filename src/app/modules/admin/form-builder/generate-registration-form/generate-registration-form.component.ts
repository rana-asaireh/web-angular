import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';

@Component({
	selector: 'hyr-generate-registration-form',
	templateUrl: './generate-registration-form.component.html',
	styleUrls: ['./generate-registration-form.component.scss'],
})
export class GenerateRegistrationFormComponent implements OnInit {
	mainRegistrationFormGroup: FormGroup = new FormGroup({});
	formName: InputBase<string> = new TextBox({
		key: 'formName',
		label: 'settings.form_builder.form_name',
		validation: { required: true },
	});

	constructor(private location: Location) {}

	ngOnInit(): void {}

	goBack(): void {
		this.location.back();
	}
}
