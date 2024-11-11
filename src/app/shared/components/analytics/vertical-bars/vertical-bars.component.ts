import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-vertical-bars',
	templateUrl: './vertical-bars.component.html',
	styleUrls: ['./vertical-bars.component.scss'],
})
export class VerticalBarsComponent {
	@Input() analysisItem: any;
	@Input() showTopActions = true;
	@Input() title = '';
}
