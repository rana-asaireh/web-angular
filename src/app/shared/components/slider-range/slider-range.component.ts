import {
	AfterViewInit,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { isNotNullable } from '@shared/utilities/object';

@Component({
	selector: 'hyr-slider-range',
	templateUrl: './slider-range.component.html',
	styleUrls: ['./slider-range.component.scss'],
})
export class SliderRangeComponent implements OnInit, OnChanges, AfterViewInit {
	@Output() changed = new EventEmitter();
	@Input() step = 1;
	@Input() min: undefined | number = 0;
	@Input() max: undefined | number = 10000;
	@Input() fromValue: number | undefined;
	@Input() toValue: number | undefined;
	@Input() from: undefined | number = 0;
	@Input() to: undefined | number = 10000;
	@ViewChild('tooltipLeft') tooltipLeft!: ElementRef;
	@ViewChild('tooltipRight') tooltipRight!: ElementRef;
	@ViewChild('progress') progress!: ElementRef;
	leftBar = '';
	rightBar = '';
	range = 0;

	ngOnInit(): void {
		this.from = this.fromValue ? this.fromValue : this.min;
		this.to = this.toValue ? this.toValue : this.max;
	}

	ngAfterViewInit(): void {
		if (isNotNullable(this.from) && this.from !== undefined && isNotNullable(this.to) && this.to !== undefined) {
			this.updateProgressBarAndToolTipPosition({ key: 'from', event: this.from, tooltipType: 'Left' });
			this.updateProgressBarAndToolTipPosition({ key: 'to', event: this.to, tooltipType: 'Right' });
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (
			changes.fromValue &&
			this.fromValue !== null &&
			this.fromValue !== undefined &&
			this.min !== undefined &&
			this.min !== null
		) {
			if (this.fromValue < this.min) {
				this.from = this.min;
			} else {
				this.from = this.fromValue;
			}
			this.updateProgressBarAndToolTipPosition({ key: 'from', event: this.from, tooltipType: 'Left' });
		}
		if (changes.toValue && this.toValue !== null && this.toValue !== undefined && this.max) {
			if (this.toValue > this.max) {
				this.to = this.max;
			} else {
				this.to = this.toValue;
			}
			this.updateProgressBarAndToolTipPosition({ key: 'to', event: this.to, tooltipType: 'Right' });
		}
		if (changes.max) {
			this.from = this.min;
			this.to = this.max;
		}
	}

	sliderChanged(eventUpdated: { key: 'from' | 'to'; tooltipType: 'Right' | 'Left' }): void {
		const changedSliderValue = this[eventUpdated.key];
		if (
			isNotNullable(this.fromValue) &&
			this.fromValue !== undefined &&
			this.toValue &&
			this.to &&
			isNotNullable(changedSliderValue) &&
			changedSliderValue !== undefined
		) {
			if (eventUpdated.key === 'from' && changedSliderValue > this.toValue) {
				this[eventUpdated.key] = Number(this.fromValue);
			}
			if (eventUpdated.key === 'to' && changedSliderValue < this.fromValue) {
				this[eventUpdated.key] = Number(this.toValue);
			}
			this.updateProgressBarAndToolTipPosition({
				key: eventUpdated.key,
				event: Number(this[eventUpdated.key]),
				tooltipType: eventUpdated.tooltipType,
			});
		}
		let toEqualsMax = false;
		if (this.to === this.max) {
			// if the value of to equals the max value set toEqualsMax flag to true
			toEqualsMax = true;
		}
		// send toEqualsMax flag with the event, in case someone needs it
		this.changed.emit({ from: this.from, to: this.to, toEqualsMax });
	}

	valueChanged(): void {
		const slider = document.querySelector('#years_of_experience .right') as any; // TODO: must be dynamic selector instead of (#years_of_experience)
		if (slider) {
			slider.style.right = '0.01%';
		}
	}

	updateProgressBarAndToolTipPosition(updatedEvent: {
		key: 'from' | 'to';
		event: number;
		tooltipType: 'Right' | 'Left';
	}): void {
		const tooltip = this?.[`tooltip${updatedEvent.tooltipType}`];
		if (isNotNullable(this?.[updatedEvent.key]) && tooltip) {
			const isLtr = document.dir === 'ltr';
			this[updatedEvent.key] = updatedEvent.event;
			const min = this.min ?? 0;
			const max = this.max ?? 100;
			const position = Math.round(((updatedEvent.event - min) / (max - min)) * 100);
			const positionOffset = Math.round((16 * position) / 100) - 16 / 2;
			const precisePosition = `${position}%  -  ${positionOffset}px `;
			if (updatedEvent.tooltipType === 'Left') {
				if (isLtr) {
					tooltip.nativeElement.style.left = 'calc((' + precisePosition + ') - 1rem)';

					this.progress.nativeElement.style.left = 'calc(' + precisePosition + ')';
				} else {
					tooltip.nativeElement.style.right = 'calc((' + precisePosition + ') - 1rem)';
					tooltip.nativeElement.style.left = 'unset';
					this.progress.nativeElement.style.right = 'calc(' + precisePosition + ')';
				}
				this.leftBar = 'calc(' + precisePosition + ')';
				tooltip.nativeElement.style.left = 'calc((' + position + '% - ' + positionOffset + 'px ) - 1rem)';
				this.progress.nativeElement.style.left = 'calc((' + position + '% - ' + positionOffset + 'px ) + 5px)';
				this.leftBar = 'calc(' + position + '% - ' + positionOffset + 'px )';
			} else {
				if (isLtr) {
					tooltip.nativeElement.style.left = 'calc((' + precisePosition + ') - 1.1rem)';
					tooltip.nativeElement.style.right = 'unset';
				} else {
					tooltip.nativeElement.style.right = 'calc((' + precisePosition + ') - 1.1rem)';
				}
				this.rightBar = 'calc(' + precisePosition + ')';
			}

			if (this.rightBar && this.leftBar) {
				this.progress.nativeElement.style.width =
					'calc((' + this.rightBar + ' - ' + this.leftBar + ' ) - 9px )';
			}
		}
	}
}
