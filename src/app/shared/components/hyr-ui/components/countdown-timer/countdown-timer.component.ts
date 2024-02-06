import { Component, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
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
	showTimer = false;
	@Input() time?: Date = new Date();
	@Output() timerFinishedEmit = new EventEmitter();
	ngOnChanges(change: SimpleChanges): void {
		if (change.time.currentValue) {
			this.setIntervalId = setInterval(() => {
				const difference = Date.parse(change.time.currentValue.toString()) - Date.parse(new Date().toString());
				const hoursDifference = getDays(difference, true);
				if (difference >= 0 && hoursDifference < 24) {
					this.hours = String(getDays(difference, true)).padStart(2, '0');
					this.minutes = String(getMinutes(difference)).padStart(2, '0');
					this.seconds = String(getSeconds(difference)).padStart(2, '0');
					this.showTimer = true;
					if (difference === 0 && hoursDifference === 0) {
						this.timerFinishedEmit.emit(true);
					}
				}
			}, 1000);
		}
	}

	ngOnDestroy(): void {
		clearInterval(this.setIntervalId);
	}
}
