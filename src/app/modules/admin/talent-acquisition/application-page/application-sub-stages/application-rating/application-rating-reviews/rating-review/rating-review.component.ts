import { Component, Input } from '@angular/core';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants/users';

@Component({
	selector: 'hyr-rating-review',
	templateUrl: './rating-review.component.html',
	styleUrls: ['./rating-review.component.scss'],
})
export class RatingReviewComponent {
	@Input() profileFields: any;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;
}
