import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-inviews-slider-viewer',
	templateUrl: './inviews-slider-viewer.component.html',
	styleUrls: ['./inviews-slider-viewer.component.scss'],
})
export class InviewsSliderViewerComponent {
	@Input() value = 0;
	constructor() {}
}
