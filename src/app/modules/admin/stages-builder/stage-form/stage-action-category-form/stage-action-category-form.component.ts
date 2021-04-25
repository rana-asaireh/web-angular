import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-stage-action-category-form',
	templateUrl: './stage-action-category-form.component.html',
	styleUrls: ['./stage-action-category-form.component.scss'],
})
export class StageActionCategoryFormComponent implements OnInit {
	form: FormGroup | null = null;

	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.stages_builder.category_name',
		placeholder: 'settings.stages_builder.enter_category_name',
		validation: {
			required: true,
		},
	});

	projectLocation: InputBase<string> = new Dropdown({
		key: 'projectLocation',
		label: 'settings.stages_builder.project_location',
		options: [],
	});
	candidateNationality: InputBase<string> = new Dropdown({
		key: 'candidateNationality',
		label: 'settings.stages_builder.candidate_nationality',
		options: [],
	});

	constructor(private inputsGeneratorService: InputsGeneratorService, public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.buildForm();
	}

	buildForm(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([
			this.name,
			this.projectLocation,
			this.candidateNationality,
		]);
	}
	closePopup(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			this.modal.close(this.form.value);
		}
	}

	editCategory(): void {}
	deleteCategory(): void {}
}
