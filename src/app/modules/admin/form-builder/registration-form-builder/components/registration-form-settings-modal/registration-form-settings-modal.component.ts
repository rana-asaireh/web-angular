import { Component, Input, OnInit } from '@angular/core';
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
	@Input() registrationFormConfigs: { english_name: string; arabic_name: string; icon: string } | undefined;
	formGroup: FormGroup = new FormGroup({});
	englishName: InputBase<string> = new TextBox({
		key: 'english_name',
		label: 'others.english_name',
		validation: { required: true },
	});
	arabicName: InputBase<string> = new TextBox({
		key: 'arabic_name',
		label: 'others.arabic_name',
	});
	icon: InputBase<string> = new FileUpload({
		key: 'icon',
		label: 'settings.dropdown_values.icon',
		config: {
			accept: 'image/*',
		},
	});

	constructor(public activeModal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.englishName, this.arabicName, this.icon]);
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		console.log(this.formGroup.value);
		if (this.formGroup.valid) {
			this.activeModal.close(this.formGroup.value);
		}
	}
}
