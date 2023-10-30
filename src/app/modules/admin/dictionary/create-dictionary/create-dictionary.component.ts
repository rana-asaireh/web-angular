import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DictionaryLanguage } from '@shared/models/dictionary.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-create-dictionary',
	templateUrl: './create-dictionary.component.html',
	styleUrls: ['./create-dictionary.component.scss'],
})
export class CreateDictionaryComponent implements OnInit {
	@Input() formValue: any;
	@Input() languages: DictionaryLanguage[] = [];
	form!: FormGroup;
	languageSchemas: TextBox[] = [];
	key = new TextBox({
		key: 'key',
		label: 'settings.dictionary.key',
		placeholder: 'others.enter',
		config: { isDisabled: false },
		validation: { required: true },
	});
	modalSchema: ModalWrapper = {};

	constructor(
		public modal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.modalSchema.title = this.formValue
			? 'settings.dropdown_values.update'
			: this.translateService.instant('settings.dropdown_values.create_new_dropdown_value', {
					dropdown_value: this.translateService.instant('settings.dictionary.dictionary'),
			  });
		this.modalSchema.submitLabel = this.formValue ? 'others.update' : 'others.submit';
		this.generateForm();
		if (this.formValue && this.key.config) {
			this.form.patchValue(this.formValue);
			this.key.config.isDisabled = true;
		}
	}

	generateForm(): void {
		this.languages.forEach(language => {
			const textBox = new TextArea({
				key: language._id,
				label: language.name,
				placeholder: 'others.enter',
				validation: { required: true },
			});
			this.languageSchemas.push(textBox);
		});
		this.form = this.inputsGeneratorService.generateFormGroup([this.key, ...this.languageSchemas]);
	}

	submitForm(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			this.modal.close(this.form.value);
		}
	}
}
