import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-name-container',
	templateUrl: './name-container.component.html',
	styleUrls: ['./name-container.component.scss'],
})
export class NameContainerComponent implements OnInit {
	@Input() names: any[] = [];
	@Input() background = '';
	@Input() size = 'fs-16';
	constructor() {}

	ngOnInit(): void {}
}
