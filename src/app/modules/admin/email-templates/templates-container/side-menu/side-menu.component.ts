import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { EmailTemplate } from '@shared/models/email-templates';

@Component({
	selector: 'hyr-email-templates-side-menu',
	templateUrl: './side-menu.component.html',
	styleUrls: ['./side-menu.component.scss'],
})
export class SideMenuComponent implements OnInit, OnChanges {
	@Input() emailTemplatesList: any;
	@Output() showEmailClicked = new EventEmitter<any>();
	@Input() emailTemplateItemDetails: EmailTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
	};
	constructor() {}

	ngOnInit(): void {}

	ngOnChanges(): void {}

	showEmailTemplate(emailTemplateData: EmailTemplate): void {
		this.showEmailClicked.emit(emailTemplateData);
	}
}
