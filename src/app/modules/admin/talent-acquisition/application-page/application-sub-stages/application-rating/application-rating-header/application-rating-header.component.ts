import { Component, Input, OnChanges } from '@angular/core';

@Component({
	selector: 'hyr-application-rating-header',
	templateUrl: './application-rating-header.component.html',
	styleUrls: ['./application-rating-header.component.scss'],
})
export class ApplicationRatingHeaderComponent implements OnChanges {
	@Input() fields!: any;
	total = 0;
	ratings = [0, 0, 0, 0, 0];
	ratio = [0, 0, 0, 0, 0];

	constructor() {}
	ngOnChanges(): void {
		this.fillRatingBars();
	}

	fillRatingBars(): void {
		this.total = 0;
		this.ratio.fill(0);
		this.ratings.fill(0);
		this.fields.ratings.forEach((rating: any) => {
			this.total += rating.rating;
			this.ratings[rating.rating - 1] += 1;
		});
		this.ratings.map((rating: any, index: number) => {
			this.ratio[index] = (rating * 100) / this.fields.ratings.length;
		});
		this.total = this.total / this.fields.ratings.length;
	}
}
