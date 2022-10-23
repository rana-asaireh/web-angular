import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-material-icons-list',
	templateUrl: './material-icons-list.component.html',
	styleUrls: ['./material-icons-list.component.scss'],
})
export class MaterialIconsListComponent {
	@Input() selectedIcon: string | undefined = '';
	@Output() iconSelected = new EventEmitter<string>();
	iconsList = ['ri-home-2-line'];

	constructor() {}
}
