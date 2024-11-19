import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES, WILD_SLIDER } from '@shared/constants/inputs';
import { INVIEWS_LEVEL } from '@shared/constants/inviews';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { PostDescription } from '@shared/models/inviews.model';
import { InviewsService } from '../services/inviews.service';

@Component({
	selector: 'hyr-inviews-slider-card',
	templateUrl: './inviews-slider-card.component.html',
	styleUrls: ['./inviews-slider-card.component.scss'],
})
export class InviewsSliderCardComponent implements OnChanges {
	@Input() postDescription!: PostDescription;
	@Input() isProfessionalInviewsType!: boolean;
	@Input() formGroup!: FormGroup;
	@Input() value = -1;
	@Input() name = '';
	// level is always of type INVIEWS_LEVEL , but the values assigned to it are from a variable of type number | string | INVIEWS_LEVEL
	@Input() level: number | string | INVIEWS_LEVEL = INVIEWS_LEVEL.MID;
	@Input() withWeightInput = false;
	sliderInput!: DynamicInput;
	weightInput!: DynamicInput;
	@Output() valueChanged: EventEmitter<any> = new EventEmitter();
	INVIEWS_LEVEL = INVIEWS_LEVEL;

	constructor(private inviewsService: InviewsService) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.value?.currentValue) {
			this.level = this.cultureFitLevel(this.value);
		}
		if (changes?.postDescription?.currentValue) {
			this.initializeInputs();
		}
	}

	initializeInputs(): void {
		this.sliderInput = {
			key: this.postDescription.key,
			label: '',
			type: WILD_SLIDER,
			config: {
				hideTopLabel: true,
			},
		};
		this.weightInput = {
			key: this.inviewsService.getInviewsWeightInputKey({ key: this.postDescription.key }),
			label: 'inviews.weight',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				isFloat: true,
				isInteger: true,
				exists: true,
				min: 0,
				max: 100,
			},
		};
	}

	cultureFitLevel(value: number): INVIEWS_LEVEL {
		return value <= 40 ? INVIEWS_LEVEL.LOW : INVIEWS_LEVEL.HIGH;
	}
}
