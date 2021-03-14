import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-rating',
	templateUrl: './rating.component.html',
	styleUrls: ['./rating.component.scss'],
})
export class RatingComponent implements OnInit {
	@Input() rate = 0;

	constructor() {}

	ngOnInit(): void {}
}
