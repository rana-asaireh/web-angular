import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DEFAULT_DATE_FORMAT, DEFAULT_DATE_TIME_FORMAT, DEFAULT_TIME_FORMAT } from '@shared/constants/general';

@Component({
	selector: 'hyr-date',
	templateUrl: './date.component.html',
	styleUrls: ['./date.component.scss'],
})
export class DateComponent implements OnChanges {
	@Input() date?: string | Date;
	@Input() formatType: 'dateAndTime' | 'date' | 'time' = 'dateAndTime';
	@Input() gmt?: string;
	format = DEFAULT_DATE_TIME_FORMAT;
	constructor() {}
	ngOnChanges(change: SimpleChanges) {
		if (change.formatType) {
			if (change.formatType.currentValue === 'date') {
				this.format = DEFAULT_DATE_FORMAT;
			} else if (change.formatType.currentValue === 'time') {
				this.format = DEFAULT_TIME_FORMAT;
			}
		}
	}
}
