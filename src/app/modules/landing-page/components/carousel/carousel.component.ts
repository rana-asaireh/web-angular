import { Component, Input, OnInit } from '@angular/core';
import { CarouselDataModel } from '@shared/models/carousel-data.model';

@Component({
	selector: 'hyr-carousel',
	templateUrl: './carousel.component.html',
	styleUrls: ['./carousel.component.scss'],
})
export class CarouselComponent implements OnInit {
	@Input() carouselData: string | CarouselDataModel[] = '';
	slidesData!: CarouselDataModel[];

	constructor() {}

	ngOnInit(): void {
		this.generateCarouselObject();
	}

	/*
	 * @params: json as string
	 * @output: parsed json
	 * convert string as json into parsed json
	 * */
	generateCarouselObject(): void {
		if (this.carouselData && typeof this.carouselData === 'string') {
			this.slidesData = JSON.parse(String(this.carouselData.split('\\n').join('').split("'").join('')));
		}
	}
}
