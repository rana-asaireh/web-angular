import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-application-rating',
	templateUrl: './application-rating.component.html',
	styleUrls: ['./application-rating.component.scss'],
})
export class ApplicationRatingComponent {
	@Input() profileFields!: any;
	@Output() ratingSubmitted = new EventEmitter();

	ratingUpdated(event: any): void {
		this.ratingSubmitted.emit(event);
	}
}
