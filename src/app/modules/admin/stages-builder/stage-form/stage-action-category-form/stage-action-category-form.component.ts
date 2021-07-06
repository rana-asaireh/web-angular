import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-stage-action-category-form',
	templateUrl: './stage-action-category-form.component.html',
	styleUrls: ['./stage-action-category-form.component.scss'],
})
export class StageActionCategoryFormComponent implements OnInit, OnChanges {
	@Input() categoryObject: any = {};
	@Input() editMode = false;
	form: FormGroup | null = null;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.stages_builder.category_name',
		placeholder: 'settings.stages_builder.enter_category_name',
		validation: {
			required: true,
		},
	});

	constructor(private inputsGeneratorService: InputsGeneratorService, public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.buildForm();
		Promise.resolve().then(() => {
			if (this.categoryObject && this.form) {
				this.form.patchValue({
					name: this.categoryObject.name,
				});
			}
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.formInitialValue?.currentValue && this.form) {
			this.form.patchValue(changes.formInitialValue.currentValue);
		}
	}

	buildForm(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([this.name]);
	}

	closePopup(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			this.modal.close({
				...this.categoryObject,
				name: this.form.value.name,
				checkList: [],
			});
		}
	}
}
