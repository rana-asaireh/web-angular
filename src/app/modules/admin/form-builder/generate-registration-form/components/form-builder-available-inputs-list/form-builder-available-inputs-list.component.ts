import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-form-builder-available-inputs-list',
	templateUrl: './form-builder-available-inputs-list.component.html',
	styleUrls: ['./form-builder-available-inputs-list.component.scss'],
})
export class FormBuilderAvailableInputsListComponent implements OnInit {
	// TODO:: give a type
	@Input() availableInputsList: any;
	constructor() {}

	ngOnInit(): void {}
}
