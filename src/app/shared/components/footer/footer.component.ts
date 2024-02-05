import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-footer',
	templateUrl: './footer.component.html',
	styleUrls: ['./footer.component.scss'],
})
export class FooterComponent {
	copyRightDate: number = new Date().getFullYear();
	@Input() withXPadding = true;
	constructor() {}
}
