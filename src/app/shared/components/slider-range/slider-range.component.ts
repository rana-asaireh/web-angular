import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-slider-range',
	templateUrl: './slider-range.component.html',
	styleUrls: ['./slider-range.component.scss'],
})
export class SliderRangeComponent implements OnInit {
	constructor() {}
	@Output() changed = new EventEmitter();
	@Input() step = 1;
	@Input() min = 0;
	@Input() max = 10000;
	from = 0;
	to = 10000;

	ngOnInit(): void {
		this.from = this.min;
		this.to = this.max;
	}

	sliderChanged(): void {
		if (this.from > this.to) {
			[this.from, this.to] = [this.to, this.from];
		}

		this.changed.emit({ from: this.from, to: this.to });
	}
}
