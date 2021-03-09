import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-stages-list',
	templateUrl: './stages-list.component.html',
	styleUrls: ['./stages-list.component.scss'],
})
export class StagesListComponent implements OnInit {
	constructor() {}

	@Input() stagesList = [];

	ngOnInit(): void {}
}
