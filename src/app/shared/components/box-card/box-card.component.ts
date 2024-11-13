import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-box-card',
	templateUrl: './box-card.component.html',
	styleUrls: ['./box-card.component.scss'],
})
export class BoxCardComponent {
	@Input() label = '';
	@Input() containerClasses = '';
	@Input() classes = '';
	@Input() fontIcon = '';
	@Input() icon = '';
	@Input() link = '';
}
