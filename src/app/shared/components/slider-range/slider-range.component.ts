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
			this.updateProgressBarAndToolTipPosition('from', this.from, 'Left');
			this.updateProgressBarAndToolTipPosition('to', this.to, 'Right');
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
		}
		if (changes.toValue && this.toValue !== null && this.toValue !== undefined && this.max) {
			if (this.toValue > this.max) {
				this.to = this.max;
			} else {
				this.to = this.toValue;
			}
		}
		if (changes.max) {
			this.from = this.min;
			this.to = this.max;
		}
	}

	sliderChanged(key: 'from' | 'to', tooltipType: 'Right' | 'Left'): void {
		const object = this[key];
		if (
			isNotNullable(this.fromValue) &&
			this.fromValue !== undefined &&
			this.toValue &&
			this.to &&
			isNotNullable(object) &&
			object !== undefined
		) {
			if (key === 'from' && object > this.toValue) {
				this[key] = Number(this.fromValue);
			}
			if (key === 'to' && object < this.fromValue) {
				this[key] = Number(this.toValue);
			}
			this.updateProgressBarAndToolTipPosition(key, Number(this[key]), tooltipType);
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

	updateProgressBarAndToolTipPosition(key: 'from' | 'to', event: number, tooltipType: 'Right' | 'Left'): void {
		const tooltip = this?.[`tooltip${tooltipType}`];
		if (isNotNullable(this?.[key]) && tooltip) {
			this[key] = event;
			const min = this.min ?? 0;
			const max = this.max ?? 100;
			const position = Math.round(((event - min) / (max - min)) * 100);
			const positionOffset = Math.round((16 * position) / 100) - 16 / 2;
			if (tooltipType === 'Left') {
				tooltip.nativeElement.style.left = 'calc((' + position + '% - ' + positionOffset + 'px ) - 1rem)';
				this.progress.nativeElement.style.left = 'calc(' + position + '% - ' + positionOffset + 'px )';
				this.leftBar = 'calc(' + position + '% - ' + positionOffset + 'px )';
			} else {
				tooltip.nativeElement.style.left = 'calc((' + position + '% - ' + positionOffset + 'px ) - 1.1rem)';
				tooltip.nativeElement.style.right = 'unset';
				this.rightBar = 'calc(' + position + '% - ' + positionOffset + 'px )';
			}
			if (this.rightBar && this.leftBar) {
				this.progress.nativeElement.style.width = 'calc(' + this.rightBar + ' - ' + this.leftBar + ' )';
			}
		}
	}
}
