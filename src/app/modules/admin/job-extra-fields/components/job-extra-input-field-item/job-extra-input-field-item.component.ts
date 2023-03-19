import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { JobExtraFieldItem } from '@shared/models/job-extra_fields.model';

@Component({
	selector: 'hyr-job-extra-input-field-item',
	templateUrl: './job-extra-input-field-item.component.html',
	styleUrls: ['./job-extra-input-field-item.component.scss'],
})
export class JobExtraInputFieldItemComponent {
	@Input() jobExtraInputFieldItem!: JobExtraFieldItem;
	@Input() canUpdate = false;
	@Input() canDelete = true;
	@Output() updateButtonClicked = new EventEmitter<any>();
	@Output() deleteButtonClicked = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});

	constructor(public activeModal: NgbActiveModal) {}
}
