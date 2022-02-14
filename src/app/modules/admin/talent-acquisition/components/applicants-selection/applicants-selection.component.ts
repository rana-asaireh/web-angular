import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicants } from '@shared/models/applicant';

@Component({
	selector: 'hyr-applicants-selection',
	templateUrl: './applicants-selection.component.html',
	styleUrls: ['./applicants-selection.component.scss'],
})
export class ApplicantsSelectionComponent implements OnInit {
	@Input() applicantsList!: Applicants;
	@Input() formGroup!: FormGroup;
	@Output() firstPageSelected: EventEmitter<boolean> = new EventEmitter();

	selectFirstPage: InputBase = new Checkbox({
		key: 'selectFirstPage',
		label: 'talent_acquisition.select_first_page',
		config: {
			hideTopLabel: true,
		},
	});

	selectAllPages: InputBase = new Checkbox({
		key: 'selectAllPages',
		label: 'talent_acquisition.select_all_pages',
		config: {
			hideTopLabel: true,
		},
	});

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.initForm();
	}

	initForm(): void {
		this.formGroup.addControl(
			this.selectFirstPage.key,
			this.inputsGeneratorService.generateFormControl(this.selectFirstPage),
		);
		this.formGroup.addControl(
			this.selectAllPages.key,
			this.inputsGeneratorService.generateFormControl(this.selectAllPages),
		);
	}

	selectAllPagesUpdated(value: boolean): void {
		if (value) {
			this.formGroup.patchValue({
				selectFirstPage: true,
			});
			this.firstPageSelected.emit(true);
		}
	}
}
