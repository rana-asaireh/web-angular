import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-info-card-list',
	templateUrl: './info-card-list.component.html',
	styleUrls: ['./info-card-list.component.scss'],
})
export class InfoCardListComponent {
	@Input() info: any;
}
