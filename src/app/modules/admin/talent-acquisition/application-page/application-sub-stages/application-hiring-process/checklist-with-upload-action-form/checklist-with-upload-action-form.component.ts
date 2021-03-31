import { Component, Input, OnInit } from '@angular/core';
import { ActionsListPipe } from '../actions-list.pipe';
import { ACTIONS } from '@shared/constants';

@Component({
	selector: 'hyr-checklist-with-upload-action-form',
	templateUrl: './checklist-with-upload-action-form.component.html',
	styleUrls: ['./checklist-with-upload-action-form.component.scss'],
})
export class ChecklistWithUploadFormComponent implements OnInit {
	constructor() {}

	@Input() actions: any;

	ngOnInit(): void {
		const actionsListPipe = new ActionsListPipe();
		this.actions = actionsListPipe.transform(ACTIONS.CHECKLIST_WITH_UPLOAD, this.actions);
		console.log(this.actions.list);
	}

	submitActionOnItem(id: string, actionName: string): void {
		console.log(id);
		console.log(actionName);
		console.log(this.actions._id);
	}
}
