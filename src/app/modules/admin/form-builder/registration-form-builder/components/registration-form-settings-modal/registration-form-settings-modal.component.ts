import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-registration-form-settings-modal',
	templateUrl: './registration-form-settings-modal.component.html',
	styleUrls: ['./registration-form-settings-modal.component.scss'],
})
export class RegistrationFormSettingsModalComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	englishRegistrationFormName: InputBase<string> = new TextBox({
		key: 'englishRegistrationFormName',
		label: 'others.english_name',
		validation: { required: true },
	});
	arabicRegistrationFormName: InputBase<string> = new TextBox({
		key: 'arabicRegistrationFormName',
		label: 'others.arabic_name',
		validation: { required: true },
	});
	icon: InputBase<string> = new FileUpload({
		key: 'icon',
		label: 'settings.dropdown_values.icon',
		validation: { required: true },
		config: {
			accept: 'image/*',
		},
	});

	constructor(public activeModal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGeneratorService.generateFormGroup([
			this.englishRegistrationFormName,
			this.arabicRegistrationFormName,
			this.icon,
		]);
	}

	onSubmit(): void {}
}
