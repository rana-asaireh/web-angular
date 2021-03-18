import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Stage } from '@shared/models/stage';

@Component({
	selector: 'hyr-stages-list',
	templateUrl: './stages-list.component.html',
	styleUrls: ['./stages-list.component.scss'],
})
export class StagesListComponent implements OnInit {
	constructor() {}

	@Input() stagesList: Stage[] = [];
	@Output() stageSelected = new EventEmitter();

	ngOnInit(): void {}
}
