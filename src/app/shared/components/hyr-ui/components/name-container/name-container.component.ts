import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-name-container',
	templateUrl: './name-container.component.html',
	styleUrls: ['./name-container.component.scss'],
})
export class NameContainerComponent {
	@Input() names?: any[];
	@Input() textColor = '';
	@Input() background = '';
	@Input() curveType: 'rounded' | 'rounded-md' = 'rounded-md';
	@Input() size = 'fs-16';
	constructor() {}
}
