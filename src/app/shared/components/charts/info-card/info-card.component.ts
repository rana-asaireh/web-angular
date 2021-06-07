import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-info-card',
	templateUrl: './info-card.component.html',
	styleUrls: ['./info-card.component.scss'],
})
export class InfoCardComponent implements OnInit {
	constructor() {}

	@Input() value = 0;
	@Input() label = '';

	ngOnInit(): void {}
}
