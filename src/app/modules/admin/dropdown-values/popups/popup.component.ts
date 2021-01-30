import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { FileUpload } from 'src/app/shared/components/form-inputs/components/file-upload/file-upload';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-create-popup',
	templateUrl: './popup.component.html',
	styleUrls: ['./popup.component.scss'],
})
export class CreatePopupComponent implements OnInit {
	modal: NgbActiveModal;
	@Input() header = '';
	@Input() inputs: {
		inputName: string;
		inputValue: string;
	}[] = [];

	inputNames: string[] = [];

	form: FormGroup = new FormGroup({});

	name: InputBase<string> = new TextBox({
		key: 'name',
		type: 'text',
		label: 'settings.dropdown_values.name',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});

	country: InputBase<string> = new Dropdown({
		key: 'country',
		label: 'settings.dropdown_values.country',
		options: [
			{ id: 1, key: 'all', value: 'all' },
			{ id: 2, key: 'active', value: 'active' },
			{ id: 3, key: 'deleted', value: 'deleted' },
		],
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});

	icon: InputBase<string> = new FileUpload({
		key: 'icon',
		label: 'settings.dropdown_values.icon',
		config: {
			accept: 'image/*',
		},
	});
	uploadedLogo: any;

	constructor(public activeModal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.inputNames = this.inputs.map(input => input.inputName);
		const inputsArray: InputBase<any>[] = [];
		this.inputs.forEach(input => {
			switch (input.inputName) {
				case 'name':
					this.name.value = input.inputValue;
					inputsArray.push(this.name);
					break;
				case 'country':
					inputsArray.push(this.country);
					break;
				case 'icon':
					inputsArray.push(this.icon);
					break;

				default:
					break;
			}
		});
		this.form = this.inputsGeneratorService.generateFormGroup(inputsArray);
	}

	onSubmit(): void {
		this.closeModal();
	}
	closeModal(): void {
		this.form.markAllAsTouched();
		setTimeout(() => {
			if (!this.form.invalid) {
				const formData = this.form.value;
				if (this.uploadedLogo) {
					formData.icon = this.uploadedLogo;
				}
				this.modal.close(formData);
			}
		}, 0);
	}

	fileUpdated(data: any): void {
		this.uploadedLogo = data.uploadResponse.file_key;
	}
}
