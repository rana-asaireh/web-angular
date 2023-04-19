import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-info-card',
	templateUrl: './info-card.component.html',
	styleUrls: ['./info-card.component.scss'],
})
export class InfoCardComponent {
	@Input() icon = '';
	@Input() title = '';
	@Input() count: number | string | undefined = 0;
	@Input() classes = '';
	@Input() backgroundColor = 'bg-light-grey';
}
