import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { getDays, getMinutes, getSeconds } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-countdown-timer',
	templateUrl: './countdown-timer.component.html',
	styleUrls: ['./countdown-timer.component.scss'],
})
export class CountdownTimerComponent implements OnChanges, OnDestroy {
	hours = '';
	minutes = '';
	seconds = '';
	setIntervalId!: NodeJS.Timeout;
	@Input() time?: Date = new Date();
	@Output() countdownTimerVisibilityChanged = new EventEmitter();

	constructor() {}

	ngOnChanges(change: SimpleChanges): void {
		if (change.time.currentValue) {
			if (Date.parse(change.time.currentValue.toString()) - Date.parse(new Date().toString()) >= 0) {
				this.countdownTimerVisibilityChanged.emit({ show: TextTrackCueList });
			}
			this.setIntervalId = setInterval(() => {
				const difference = Date.parse(change.time.currentValue.toString()) - Date.parse(new Date().toString());
				if (difference < 0) {
					this.countdownTimerVisibilityChanged.emit({ show: false });
				}
				this.hours = String(getDays(difference, true)).padStart(2, '0');
				this.minutes = String(getMinutes(difference)).padStart(2, '0');
				this.seconds = String(getSeconds(difference)).padStart(2, '0');
			}, 1000);
		}
	}

	ngOnDestroy(): void {
		clearInterval(this.setIntervalId);
	}
}
