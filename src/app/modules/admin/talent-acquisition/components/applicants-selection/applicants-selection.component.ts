import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { Applicants } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-applicants-selection',
	templateUrl: './applicants-selection.component.html',
	styleUrls: ['./applicants-selection.component.scss'],
})
export class ApplicantsSelectionComponent implements OnInit {
	@Input() applicantsList!: Applicants;
	@Input() formGroup!: FormGroup;
	@Output() firstPageSelected: EventEmitter<boolean> = new EventEmitter();

	selectFirstPage: DynamicInput = {
		key: 'selectFirstPage',
		label: 'talent_acquisition.select_first_page',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	selectAllPages: DynamicInput = {
		key: 'selectAllPages',
		label: 'talent_acquisition.select_all_pages',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};

	constructor() {}

	ngOnInit(): void {}

	updateSelectFirstPageValue(value: boolean): void {
		if (value) {
			this.formGroup.patchValue({
				selectFirstPage: true,
			});
			this.firstPageSelected.emit(true);
		}
	}
}
