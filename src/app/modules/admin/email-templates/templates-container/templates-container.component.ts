import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { EmailTemplatesService } from '../service/email-templates.service';
import { EmailTemplate } from '../../../../shared/models/email-templates';

@Component({
	selector: 'hyr-templates-container',
	templateUrl: './templates-container.component.html',
	styleUrls: ['./templates-container.component.scss'],
})
export class TemplatesContainerComponent implements OnInit {
	mode = 'edit';
	formGroup: FormGroup = new FormGroup({});
	emailTemplatesList: EmailTemplate[] = [];

	constructor(private emailTemplatesService: EmailTemplatesService) {}

	ngOnInit(): void {
		this.getEmailTemplatesList();
	}

	getEmailTemplatesList(): void {
		this.emailTemplatesService.getAll().subscribe((data: EmailTemplate[]) => {
			console.log(data);
			this.emailTemplatesList = data;
		});
	}

	preview(): void {
		this.mode = 'preview';
	}

	exitPreview(): void {
		this.mode = 'edit';
	}

	submitEmailTemplate(emailTemplateData: any): void {
		console.log(emailTemplateData);
	}
}
