import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-simple-info-card',
	templateUrl: './simple-info-card.component.html',
	styleUrls: ['./simple-info-card.component.scss'],
})
export class SimpleInfoCardComponent implements OnInit {
	@Input() value: number | string | null = '';
	@Input() label = '';

	constructor() {}

	ngOnInit(): void {}
}
