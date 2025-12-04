import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-icon-card',
	templateUrl: './icon-card.component.html',
	styleUrls: ['./icon-card.component.scss'],
})
export class IconCardComponent {
	@Input() header = '';
	@Input() type: 'string' | 'date' | 'currency' | '' = '';
	@Input() value?: any = '';
	@Input() withShadow = false;
	@Input() valueSecondaryLabel = '';
	@Input() icon = '';
	@Input() hint = '';
	@Input() currency = '';
}
