import { Component, Input, OnInit } from '@angular/core';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants/users';

@Component({
	selector: 'hyr-rating-review',
	templateUrl: './rating-review.component.html',
	styleUrls: ['./rating-review.component.scss'],
})
export class RatingReviewComponent implements OnInit {
	@Input() profileFields: any;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;

	constructor() {}

	ngOnInit(): void {}
}
