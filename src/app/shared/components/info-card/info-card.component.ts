import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-info-card',
	templateUrl: './info-card.component.html',
	styleUrls: ['./info-card.component.scss'],
})
export class InfoCardComponent implements OnInit {
	@Input() icon = '';
	@Input() title = '';
	@Input() count = 0;
	@Input() classes = '';

	constructor() {}

	ngOnInit(): void {}
}
