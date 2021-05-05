import { Component, OnInit } from '@angular/core';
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
	form: FormGroup = new FormGroup({});
	key = new TextBox({
		key: 'key',
		label: 'settings.dictionary.key',
		placeholder: '',
		config: { classes: '' },
		validation: { required: true },
	});
	english = new TextBox({
		key: 'english',
		label: 'settings.dictionary.english',
		placeholder: '',
		config: { classes: '' },
		validation: { required: true },
	});
	arabic = new TextBox({
		key: 'arabic',
		label: 'settings.dictionary.arabic',
		placeholder: '',
		config: { classes: '' },
		validation: { required: true },
	});

	constructor(public modal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.form.addControl('key', this.inputsGeneratorService.generateFormControl(this.key));
		this.form.addControl('english', this.inputsGeneratorService.generateFormControl(this.english));
		this.form.addControl('arabic', this.inputsGeneratorService.generateFormControl(this.arabic));
	}

	submitForm(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			console.log(this.form.value);
			this.modal.close();
		}
	}
}
