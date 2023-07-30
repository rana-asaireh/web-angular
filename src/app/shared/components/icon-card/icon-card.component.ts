import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-icon-card',
	templateUrl: './icon-card.component.html',
	styleUrls: ['./icon-card.component.scss'],
})
export class IconCardComponent implements OnInit {
	@Input() header = '';
	@Input() type: 'string' | 'date' | 'currency' | '' = '';
	@Input() value?: unknown = '';
	@Input() valueSecondaryLabel = '';
	@Input() icon = '';
	constructor() {}

	ngOnInit(): void {}
}
