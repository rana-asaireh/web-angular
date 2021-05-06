import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-create-dictionary',
	templateUrl: './create-dictionary.component.html',
	styleUrls: ['./create-dictionary.component.scss'],
})
export class CreateDictionaryComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() formValue: any;
	key = new TextBox({
		key: 'key',
		label: 'settings.dictionary.key',
		placeholder: '',
		config: { isReadOnly: false },
		validation: { required: true },
	});
	english = new TextBox({
		key: 'english',
		label: 'settings.dictionary.english',
		placeholder: '',
		validation: { required: true },
	});
	arabic = new TextBox({
		key: 'arabic',
		label: 'settings.dictionary.arabic',
		placeholder: '',
		validation: { required: true },
	});

	constructor(public modal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.form.addControl('key', this.inputsGeneratorService.generateFormControl(this.key));
		this.form.addControl('english', this.inputsGeneratorService.generateFormControl(this.english));
		this.form.addControl('arabic', this.inputsGeneratorService.generateFormControl(this.arabic));
		if (this.formValue && this.key.config) {
			this.form.patchValue(this.formValue);
			this.key.config.isReadOnly = true;
		}
	}

	submitForm(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			this.modal.close();
		}
	}
}
