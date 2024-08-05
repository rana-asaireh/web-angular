import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';

@Component({
	selector: 'hyr-rating',
	templateUrl: './rating.component.html',
	styleUrls: ['./rating.component.scss'],
})
export class RatingComponent implements OnInit {
	@Input() rate = 0;
	@Input() max = 5;
	@Input() readonly = true;
	@Input() classes = ['text-gold'];
	@Input() showText = false;

	@Output() rateChanged = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}

	rateChange(event: number): void {
		this.rateChanged.emit(event);
	}
}
