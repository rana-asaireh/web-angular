import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-form-builder-available-inputs-list',
	templateUrl: './form-builder-available-inputs-list.component.html',
	styleUrls: ['./form-builder-available-inputs-list.component.scss'],
})
export class FormBuilderAvailableInputsListComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() availableInputsList: DynamicInput[] = [];
	icons = {
		text_input: 'description',
		date: 'event_available',
		upload: 'upload_file',
		composite: 'widgets',
		phone: 'phone_in_talk',
		single_choices: 'radio_button_checked',
		dropdown_values: 'list_alt',
		free_text: 'text_snippet',
	};
	constructor() {}

	ngOnInit(): void {}
}
