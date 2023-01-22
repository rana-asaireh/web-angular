import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-update-delete-restore',
	templateUrl: './update-delete-restore.component.html',
	styleUrls: ['./update-delete-restore.component.scss'],
})
export class UpdateDeleteRestoreComponent {
	@Input() isCanDelete = false;
	@Input() isCanUpdate = false;
	@Input() isCanRestore = false;
	@Output() updateButtonClicked = new EventEmitter();
	@Output() deleteButtonClicked = new EventEmitter();
	@Output() restoreButtonClicked = new EventEmitter();

	constructor() {}

	onUpdate(): void {
		this.updateButtonClicked.emit();
	}

	onDelete(): void {
		this.deleteButtonClicked.emit();
	}

	onResotre(): void {
		this.restoreButtonClicked.emit();
	}
}
