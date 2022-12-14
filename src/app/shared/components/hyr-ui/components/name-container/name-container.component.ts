import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-name-container',
	templateUrl: './name-container.component.html',
	styleUrls: ['./name-container.component.scss'],
})
export class NameContainerComponent {
	@Input() names?: any[];
	@Input() background = '';
	@Input() size = 'fs-16';
	constructor() {}
}
