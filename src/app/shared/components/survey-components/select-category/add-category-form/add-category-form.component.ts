import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-add-category-form',
	templateUrl: './add-category-form.component.html',
	styleUrls: ['./add-category-form.component.scss'],
})
export class AddCategoryFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	constructor(private inputsGenerator: InputsGeneratorService, private translateService: TranslateService) {}
	@Output() newCategoryAdded = new EventEmitter<any>();
	@Output() cancel = new EventEmitter<any>();
	modalSchema!: ModalWrapper;

	categoryName: InputBase<string> = new TextBox({
		key: 'categoryName',
		label: 'settings.evaluation_form.category_name',
		placeholder: 'others.enter_v2',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});

	addNewCategory(): void {
		if (this.formGroup.value) {
			this.newCategoryAdded.emit(this.formGroup.value.categoryName);
		}
	}

	cancelModal(): void {
		this.cancel.emit();
	}

	ngOnInit(): void {
		this.formGroup.addControl('categoryName', this.inputsGenerator.generateFormControl(this.categoryName));

		this.modalSchema = {
			title: this.translateService.instant('settings.dropdown_values.create_new_dropdown_value', {
				dropdown_value: this.translateService.instant('internal_database.category'),
			}),
			isCloseButtonShown: false,
			isSubmitButtonShown: false,
		};
	}
}
