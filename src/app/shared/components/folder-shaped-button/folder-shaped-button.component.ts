import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-folder-shaped-button',
	templateUrl: './folder-shaped-button.component.html',
	styleUrls: ['./folder-shaped-button.component.scss'],
})
export class FolderShapedButtonComponent {
	@Input() activeFolder = false;
	@Input() primaryLabel = '';
	@Input() secondaryLabel: string | number = '';
	@Output() selectedFolder = new EventEmitter();

	constructor() {}
}
