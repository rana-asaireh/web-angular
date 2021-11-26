import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { EmailTemplatesService } from '../service/email-templates.service';
import { EmailTemplate } from '@shared/models/email-templates';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-templates-container',
	templateUrl: './templates-container.component.html',
	styleUrls: ['./templates-container.component.scss'],
})
export class TemplatesContainerComponent implements OnInit {
	mode = 'edit';
	formGroup: FormGroup = new FormGroup({});
	smsFormGroup: FormGroup = new FormGroup({});
	emailTemplatesList: EmailTemplate[] = [];
	alertMessage = '';
	successMsg = '';
	isLoading = false;
	alertType = ALERT_TYPES.ERROR;
	selectedEmailData: EmailTemplate = { _id: '', content: '', name: '', subject: '', email_variables: [] };
	smsEnabled = false;
	constructor(
		private emailTemplatesService: EmailTemplatesService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getEmailTemplatesList();
		this.getWebsiteSettings();
	}

	getEmailTemplatesList(): void {
		this.emailTemplatesService.getAll().subscribe((data: EmailTemplate[]) => {
			// set first item as default selected email template
			if (!this.selectedEmailData._id && data[0]) {
				this.selectedEmailData = data[0][0];
			}

			this.emailTemplatesList = data;
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.smsEnabled = settings.sms_enabled;
		});
	}

	getEmailTemplateDetails(id: string): void {
		this.emailTemplatesService.getItem(id).subscribe((data: EmailTemplate) => {
			this.selectedEmailData = data;
		});
	}

	preview(emailTemplateData: EmailTemplate): void {
		this.mode = 'preview';
		this.selectedEmailData = emailTemplateData;
	}

	exitPreview(): void {
		this.mode = 'edit';
	}

	showEmailTemplate(emailTemplateData: EmailTemplate): void {
		this.selectedEmailData = emailTemplateData;
	}

	submitEmailTemplate(emailTemplateData: any): void {
		this.isLoading = true;
		this.alertMessage = '';
		this.emailTemplatesService.update(emailTemplateData).subscribe(
			() => {
				this.alertType = ALERT_TYPES.SUCCESS;
				this.alertMessage = 'settings.email_templates.email_template_updated_successfully';
				this.isLoading = false;
				this.getEmailTemplatesList();
				this.getEmailTemplateDetails(emailTemplateData._id);
			},
			error => {
				this.isLoading = false;
				this.alertType = ALERT_TYPES.ERROR;
				this.alertMessage = error?.error?.message;
			},
		);
	}

	submitSmsTemplate(smsTemplateData: any): void {
		this.isLoading = true;
		this.alertMessage = '';
		this.emailTemplatesService.updateSms(smsTemplateData).subscribe(
			() => {
				this.alertType = ALERT_TYPES.SUCCESS;
				this.alertMessage = 'settings.sms_templates.sms_template_updated_successfully';
				this.isLoading = false;
				this.getEmailTemplatesList();
				this.getEmailTemplateDetails(smsTemplateData._id);
			},
			error => {
				this.isLoading = false;
				this.alertType = ALERT_TYPES.ERROR;
				this.alertMessage = error?.error?.message;
			},
		);
	}
}
