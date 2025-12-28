import { Component, Input, EventEmitter, Output } from '@angular/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-rating',
	templateUrl: './rating.component.html',
	styleUrls: ['./rating.component.scss'],
})
export class RatingComponent {
	@Input() rate = 0;
	@Input() max = 5;
	@Input() readonly = true;
	@Input() classes = ['text-gold'];
	@Input() showText = false;

	@Output() rateChanged = new EventEmitter<any>();
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	rateChange(event: number): void {
		this.rateChanged.emit(event);
	}
}
