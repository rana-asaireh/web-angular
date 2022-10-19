import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';

@Component({
	selector: 'hyr-slider-range',
	templateUrl: './slider-range.component.html',
	styleUrls: ['./slider-range.component.scss'],
})
export class SliderRangeComponent implements OnInit, OnChanges {
	constructor() {}
	@Output() changed = new EventEmitter();
	@Input() step = 1;
	@Input() min: undefined | number = 0;
	@Input() max: undefined | number = 10000;
	@Input() showPlusOnMax = false;
	@Input() fromValue: number | undefined;
	@Input() toValue: number | undefined;
	@Input() from: undefined | number = 0;
	@Input() to: undefined | number = 10000;

	ngOnInit(): void {
		this.from = this.fromValue ? this.fromValue : this.min;
		this.to = this.toValue ? this.toValue : this.max;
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

	sliderChanged(): void {
		if (this.from && this.to && this.from > this.to) {
			[this.from, this.to] = [this.to, this.from];
		}
		let toEqualsMax = false;
		if (this.to === this.max) {
			// if the value of to equals the max value set toEqualsMax flag to true
			toEqualsMax = true;
		}
		// send toEqualsMax flag with the event, in case someone needs it
		this.changed.emit({ from: this.from, to: this.to, toEqualsMax });
	}

	valueChanged(e: any): void {
		const slider = document.querySelector('#years_of_experience .right') as any; //TODO: must be dynamic selector instead of (#years_of_experience)
		if (slider) {
			console.log(e);
			slider.style.right = '0.01%';
		}
	}
}
