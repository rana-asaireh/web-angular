import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INVIEWS_LEVEL } from '@shared/constants/inviews';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-inviews-slider-card',
	templateUrl: './inviews-slider-card.component.html',
	styleUrls: ['./inviews-slider-card.component.scss'],
})
export class InviewsSliderCardComponent implements OnChanges {
	@Input() input!: DynamicInput;
	@Input() formGroup!: FormGroup;
	@Input() value = -1;
	@Input() name = '';
	@Input() level = INVIEWS_LEVEL.MID;
	@Output() valueChanged: EventEmitter<any> = new EventEmitter();
	INVIEWS_LEVEL = INVIEWS_LEVEL;

	constructor() {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.value?.currentValue) {
			this.level = this.cultureFitLevel(this.value);
		}
	}

	cultureFitLevel(value: number): string {
		return value <= 40 ? INVIEWS_LEVEL.LOW : INVIEWS_LEVEL.HIGH;
	}
}
