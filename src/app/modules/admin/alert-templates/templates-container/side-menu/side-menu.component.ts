import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CUSTOM_EMAIL_VARIABLES } from '@shared/constants/email-template';
import { CUSTOM_EMAIL_KEY } from '@shared/constants/general';
import { AlertTemplate, AlertTemplateGroup } from '@shared/models/templates';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-email-templates-side-menu',
	templateUrl: './side-menu.component.html',
	styleUrls: ['./side-menu.component.scss'],
})
export class SideMenuComponent implements OnInit {
	@Input() alertTemplateList: AlertTemplateGroup = {};
	@Input() alertTemplateDetails?: AlertTemplate;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isCustomTemplates = false;
	@Output() showEmailClicked = new EventEmitter<any>();
	@Output() deleteEmailClicked = new EventEmitter<AlertTemplate>();
	CUSTOM_EMAIL_KEY = CUSTOM_EMAIL_KEY;
	currentLanguage = '';

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.getCurrentLang();
	}

	showEmailTemplate(emailTemplateData: AlertTemplate): void {
		emailTemplateData.pre_defined
			? this.showEmailClicked.emit(emailTemplateData)
			: // override variables for custom email
			  this.showEmailClicked.emit({ ...emailTemplateData, email_variables: CUSTOM_EMAIL_VARIABLES });
	}

	getCurrentLang() {
		this.currentLanguage = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	createTemplate(): void {
		this.showEmailClicked.emit({
			content: '',
			name: '',
			subject: '',
			email_variables: CUSTOM_EMAIL_VARIABLES,
			email_enabled: true,
			notification_enabled: false,
			pre_defined: false,
		});
	}
}
