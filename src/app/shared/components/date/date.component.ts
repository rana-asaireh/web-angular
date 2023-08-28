import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
	selector: 'hyr-date',
	templateUrl: './date.component.html',
	styleUrls: ['./date.component.scss'],
})
export class DateComponent implements OnChanges {
	@Input() date?: string | Date;
	@Input() withTime = true;
	format = 'd MMMM, y  h:mm a';
	constructor() {}
	ngOnChanges(change: SimpleChanges) {
		if (change.withTime) {
			if (!change.withTime.currentValue) {
				this.format = 'd MMMM, y';
			}
		}
	}
}
