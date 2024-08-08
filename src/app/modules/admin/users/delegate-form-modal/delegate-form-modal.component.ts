import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Admin } from '@shared/models/admin.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-delegate-form-modal',
	templateUrl: './delegate-form-modal.component.html',
	styleUrls: ['./delegate-form-modal.component.scss'],
})
export class DelegateFormModalComponent implements OnInit {
	@Input() userData?: Admin;
	modalSchema: ModalWrapper = {
		title: 'settings.admin.edit_user_delegation',
		submitLabel: 'others.update',
		type: 'submit',
	};
	isLoading = false;
	isGrantedUsersListType = false;
	delegateFormGroup: FormGroup = new FormGroup({});
	//TODO: handle integration
	constructor() {}

	ngOnInit(): void {}

	onSubmit(): void {
		console.log(this.delegateFormGroup.getRawValue());
	}
}
