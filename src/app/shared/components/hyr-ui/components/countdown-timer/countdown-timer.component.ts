import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
	selector: 'hyr-countdown-timer',
	templateUrl: './countdown-timer.component.html',
	styleUrls: ['./countdown-timer.component.scss'],
})
export class CountdownTimerComponent implements OnChanges {
	hours = '';
	minutes = '';
	seconds = '';
	@Input() time?: Date = new Date();

	constructor() {}

	ngOnChanges(change: SimpleChanges): void {
		if (change.time.currentValue) {
			setInterval(() => {
				const total = Date.parse(change.time.currentValue.toString()) - Date.parse(new Date().toString());
				this.hours = String(Math.floor((total / (1000 * 60 * 60)) % 24)).padStart(2, '0');
				this.minutes = String(Math.floor((total / 1000 / 60) % 60)).padStart(2, '0');
				this.seconds = String(Math.floor((total / 1000) % 60)).padStart(2, '0');
			}, 1000);
		}
	}
}
