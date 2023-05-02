import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AlertTemplate, AlertTemplateGroup } from '@shared/models/templates';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-email-templates-side-menu',
	templateUrl: './side-menu.component.html',
	styleUrls: ['./side-menu.component.scss'],
})
export class SideMenuComponent {
	@Input() alertTemplateList: AlertTemplateGroup = {};
	@Output() showEmailClicked = new EventEmitter<any>();
	@Input() alertTemplateDetails?: AlertTemplate;
	@Input() websiteSettings!: WebsiteSettings;

	constructor() {}

	showEmailTemplate(emailTemplateData: AlertTemplate): void {
		this.showEmailClicked.emit(emailTemplateData);
	}
}
