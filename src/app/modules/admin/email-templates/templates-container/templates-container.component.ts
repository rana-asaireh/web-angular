import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { EmailTemplatesService } from '../service/email-templates.service';
import { EmailTemplate, SmsTemplate } from '@shared/models/templates';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { SmsTemplatesService } from '../../sms-templates/sms-templates.service';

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
	isLoading = false;
	selectedEmailData: EmailTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		email_enabled: true,
	};
	smsEnabled = false;
	constructor(
		private emailTemplatesService: EmailTemplatesService,
		private smsTemplatesService: SmsTemplatesService,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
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
			this.smsEnabled = settings.sms_settings?.enabled;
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
		this.emailTemplatesService.update(emailTemplateData).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('settings.email_templates.email_template_updated_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
				this.isLoading = false;
				this.getEmailTemplatesList();
				this.getEmailTemplateDetails(emailTemplateData._id);
			},
			error => {
				this.isLoading = false;
				this.toastService.show(this.translateService.instant(error?.error?.message), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	submitSmsTemplate(smsTemplateData: SmsTemplate): void {
		this.isLoading = true;
		this.smsTemplatesService.update(smsTemplateData).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('settings.sms_templates.sms_template_updated_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
				this.isLoading = false;
				this.getEmailTemplatesList();
				this.getEmailTemplateDetails(smsTemplateData._id);
			},
			error => {
				this.isLoading = false;
				this.toastService.show(this.translateService.instant(error?.error?.message), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
