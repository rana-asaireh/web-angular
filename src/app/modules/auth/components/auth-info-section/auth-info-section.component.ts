import { Component, ContentChild, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-auth-info-section',
	templateUrl: './auth-info-section.component.html',
	styleUrls: ['./auth-info-section.component.scss'],
})
export class AuthInfoSectionComponent {
	@ContentChild('infoSectionTemplate') itemTemplateRef!: TemplateRef<any>;

	constructor() {}
}
