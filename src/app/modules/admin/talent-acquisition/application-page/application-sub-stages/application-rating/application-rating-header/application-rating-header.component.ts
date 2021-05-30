import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';

@Component({
	selector: 'hyr-application-rating-header',
	templateUrl: './application-rating-header.component.html',
	styleUrls: ['./application-rating-header.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationRatingHeaderComponent implements OnChanges {
	@Input() profileFields!: any;
	total = 0;
	ratings = [0, 0, 0, 0, 0];
	ratio = [0, 0, 0, 0, 0];

	constructor() {}
	ngOnChanges(): void {
		if (this.profileFields?.ratings?.length) {
			this.fillRatingBars();
		}
	}

	fillRatingBars(): void {
		this.total = 0;
		this.ratio.fill(0);
		this.ratings.fill(0);
		this.profileFields?.ratings?.forEach((rating: any) => {
			this.total += rating?.rating;
			// aggregate ratings in an array of index = rating stars, value = ratings number
			this.ratings[rating.rating - 1] += 1;
		});
		this.ratings.map((rating: any, index: number) => {
			// calculate rating ratio according to the total number of ratings
			this.ratio[index] = (rating * 100) / this.profileFields.ratings.length;
		});
		this.total = this.total / this.profileFields.ratings.length;
	}
}
