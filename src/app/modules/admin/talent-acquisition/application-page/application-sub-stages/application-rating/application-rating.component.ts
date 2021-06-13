import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-application-rating',
	templateUrl: './application-rating.component.html',
	styleUrls: ['./application-rating.component.scss'],
})
export class ApplicationRatingComponent implements OnInit {
	@Input() profileFields!: any;
	@Output() ratingSubmitted = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}

	ratingUpdated(event: any): void {
		this.ratingSubmitted.emit(event);
	}
}
