import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
	selector: 'hyr-date',
	templateUrl: './date.component.html',
	styleUrls: ['./date.component.scss'],
})
export class DateComponent implements OnChanges {
	@Input() date?: string | Date;
	@Input() formatType: 'dateAndTime' | 'date' | 'time' = 'dateAndTime';
	@Input() gmt?: string;
	format = 'd MMMM, y  h:mm a';
	constructor() {}
	ngOnChanges(change: SimpleChanges) {
		if (change.formatType) {
			if (change.formatType.currentValue === 'date') {
				this.format = 'd MMMM, y';
			} else if (change.formatType.currentValue === 'time') {
				this.format = 'h:mm a';
			}
		}
	}
}
