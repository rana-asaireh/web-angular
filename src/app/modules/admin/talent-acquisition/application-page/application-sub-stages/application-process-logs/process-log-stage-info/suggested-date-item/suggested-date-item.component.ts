import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-suggested-date-item',
	templateUrl: './suggested-date-item.component.html',
	styleUrls: ['./suggested-date-item.component.scss'],
})
export class SuggestedDateItemComponent {
	@Input() date?: string | Date;
	@Input() timezone?: string;
}
