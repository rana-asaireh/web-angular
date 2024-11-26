import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-simple-info-card',
	templateUrl: './simple-info-card.component.html',
	styleUrls: ['./simple-info-card.component.scss'],
})
export class SimpleInfoCardComponent {
	@Input() value: number | string = '';
	@Input() label = '';
}
