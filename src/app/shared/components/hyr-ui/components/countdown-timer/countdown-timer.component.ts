import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';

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
	@Output() hideCountdown = new EventEmitter();

	constructor() {}

	ngOnChanges(change: SimpleChanges): void {
		if (change.time.currentValue) {
			this.setIntervalId = setInterval(() => {
				const total = Date.parse(change.time.currentValue.toString()) - Date.parse(new Date().toString());
				if (total < 0) {
					this.hideCountdown.emit();
				}
				this.hours = String(Math.floor(total / (1000 * 60 * 60))).padStart(2, '0');
				this.minutes = String(Math.floor((total / 1000 / 60) % 60)).padStart(2, '0');
				this.seconds = String(Math.floor((total / 1000) % 60)).padStart(2, '0');
			}, 1000);
		}
	}
	ngOnDestroy(): void {
		clearInterval(this.setIntervalId);
	}
}
