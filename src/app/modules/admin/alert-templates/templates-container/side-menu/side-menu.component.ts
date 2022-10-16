import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AlertTemplate } from '@shared/models/templates';

@Component({
	selector: 'hyr-email-templates-side-menu',
	templateUrl: './side-menu.component.html',
	styleUrls: ['./side-menu.component.scss'],
})
export class SideMenuComponent {
	@Input() alertTemplateList: any;
	@Output() showEmailClicked = new EventEmitter<any>();
	@Input() alertTemplateDetails?: AlertTemplate;
	constructor() {}

	showEmailTemplate(emailTemplateData: AlertTemplate): void {
		this.showEmailClicked.emit(emailTemplateData);
	}
}
