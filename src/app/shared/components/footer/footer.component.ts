import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-footer',
	templateUrl: './footer.component.html',
	styleUrls: ['./footer.component.scss'],
})
export class FooterComponent {
	@Input() showLanguageSelector = false;
	copyRightDate: number = new Date().getFullYear();
	constructor() {}
}
