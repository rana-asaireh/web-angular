import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';

@Component({
	selector: 'hyr-question-timer',
	templateUrl: './question-timer.component.html',
	styleUrls: ['./question-timer.component.scss'],
})
export class QuestionTimerComponent implements OnChanges, OnInit, OnDestroy {
	@Input() startTime?: Date;
	@Input() interval?: number;
	@Output() timerEnd = new EventEmitter<void>();
	minutes = 0;
	seconds = 0;
	intervalId?: NodeJS.Timeout;

	constructor() {}

	ngOnInit(): void {
		this.generateTime();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.startTime?.currentValue && changes?.interval?.currentValue) {
			this.generateTime();
		}
	}

	generateTime(): void {
		if (this.intervalId) {
			clearInterval(this.intervalId);
		}
		if (this.startTime && this.interval) {
			const endDate = new Date(this.startTime);
			endDate.setMinutes(endDate.getMinutes() + this.interval);

			const currentDate = new Date();
			if (endDate.getTime() > currentDate.getTime()) {
				const timeDiff = endDate.getTime() - currentDate.getTime();
				this.minutes = Math.floor(timeDiff / 1000 / 60);
				this.seconds = Math.floor(timeDiff / 1000 - this.minutes * 60);
				this.startTimer();
			}
		}
	}

	startTimer(): void {
		this.intervalId = setInterval(() => {
			if (this.minutes === 0 && this.seconds === 0) {
				if (this.intervalId) {
					clearInterval(this.intervalId);
				}
				this.timerEnd.emit();
				return;
			}
			if (this.seconds === 0) {
				this.minutes--;
				this.seconds = 59;
			} else {
				this.seconds--;
			}
		}, 1000);
	}

	ngOnDestroy(): void {
		if (this.intervalId) {
			clearInterval(this.intervalId);
		}
	}
}
