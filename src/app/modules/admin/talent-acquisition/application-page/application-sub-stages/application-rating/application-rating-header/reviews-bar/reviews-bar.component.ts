import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-reviews-bar',
	templateUrl: './reviews-bar.component.html',
	styleUrls: ['./reviews-bar.component.scss'],
})
export class ReviewsBarComponent {
	@Input() rate = 0; // grade of bar from 1 to 100
	@Input() stars = 1; // number of rating stars from 1 to 5
}
