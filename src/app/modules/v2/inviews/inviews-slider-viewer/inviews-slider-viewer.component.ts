import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-inviews-slider-viewer',
	templateUrl: './inviews-slider-viewer.component.html',
	styleUrls: ['./inviews-slider-viewer.component.scss'],
})
export class InviewsSliderViewerComponent implements OnInit {
	@Input() value = 0;
	constructor() {}

	ngOnInit(): void {}
}
