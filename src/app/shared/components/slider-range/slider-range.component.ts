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
	@Input() min = 0;
	@Input() max = 10000;
	@Input() showPlusOnMax = false;
	from = 0;
	to = 10000;

	ngOnInit(): void {
		this.from = this.min;
		this.to = this.max;
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.max) {
			this.from = this.min;
			this.to = this.max;
		}
	}

	sliderChanged(): void {
		if (this.from > this.to) {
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
}
