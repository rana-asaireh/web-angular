import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-folder-shaped-button',
	templateUrl: './folder-shaped-button.component.html',
	styleUrls: ['./folder-shaped-button.component.scss'],
})
export class FolderShapedButtonComponent implements OnInit {
	@Input() activeFolder = false;
	@Input() primaryLabel = '';
	@Input() secondaryLabel: string | number = '';
	@Output() selectedFolder = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}
