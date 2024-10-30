import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { WILD_SLIDER } from '@shared/constants/inputs';
import { INVIEWS_LEVEL } from '@shared/constants/inviews';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { PostDescription } from '@shared/models/inviews.model';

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
	@Input() level: string | INVIEWS_LEVEL = INVIEWS_LEVEL.MID;
	input!: DynamicInput;
	@Output() valueChanged: EventEmitter<any> = new EventEmitter();
	INVIEWS_LEVEL = INVIEWS_LEVEL;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.value?.currentValue) {
			this.level = this.cultureFitLevel(this.value);
		}
		if (changes?.postDescription?.currentValue) {
			console.log(JSON.parse(JSON.stringify(this.postDescription)));
			this.initializeInputs();
		}
	}

	initializeInputs(): void {
		this.input = {
			key: this.postDescription.key,
			label: '',
			type: WILD_SLIDER,
			config: {
				hideTopLabel: true,
			},
		};
	}

	cultureFitLevel(value: number): INVIEWS_LEVEL {
		return value <= 40 ? INVIEWS_LEVEL.LOW : INVIEWS_LEVEL.HIGH;
	}
}
