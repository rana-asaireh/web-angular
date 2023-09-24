import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AlertTemplate } from '@shared/models/templates';
import { LogoTheme } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-email-template-preview',
	templateUrl: './email-template-preview.component.html',
	styleUrls: ['./email-template-preview.component.scss'],
})
export class EmailTemplatePreviewComponent implements OnInit {
	@Output() exitPreviewClicked = new EventEmitter<any>();
	@Input() selectedLanguage!: string;
	@Input() logo!: LogoTheme;
	@Input() emailTemplateItemDetails: AlertTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		translations: {},
	};

	constructor() {}

	ngOnInit(): void {}

	exitPreview(): void {
		this.exitPreviewClicked.emit();
	}
}
