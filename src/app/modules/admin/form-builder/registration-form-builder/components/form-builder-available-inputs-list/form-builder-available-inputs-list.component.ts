import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { JobSeekerDynamicInput } from '@shared/models/job-seeker-dynamic-field.model';

@Component({
	selector: 'hyr-form-builder-available-inputs-list',
	templateUrl: './form-builder-available-inputs-list.component.html',
	styleUrls: ['./form-builder-available-inputs-list.component.scss'],
})
export class FormBuilderAvailableInputsListComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() availableInputsList: JobSeekerDynamicInput[] = [];
	@Input() canRemoveCustomFields = false;
	@Input() totalDocs = 0;
	@Output() removeCustomFieldClicked = new EventEmitter<any>();
	@Output() editCustomFieldClicked = new EventEmitter<any>();
	@Output() loadMoreClicked = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}
}
