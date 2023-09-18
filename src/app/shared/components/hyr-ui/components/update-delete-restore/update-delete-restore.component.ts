import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-update-delete-restore',
	templateUrl: './update-delete-restore.component.html',
	styleUrls: ['./update-delete-restore.component.scss'],
})
export class UpdateDeleteRestoreComponent {
	@Input() canDelete = false;
	@Input() canUpdate = false;
	@Input() updateRouterLink: string | null = null;
	@Input() canRestore = false;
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

	onRestore(): void {
		this.restoreButtonClicked.emit();
	}
}
