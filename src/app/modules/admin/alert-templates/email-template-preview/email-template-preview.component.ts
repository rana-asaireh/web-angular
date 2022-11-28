import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AlertTemplate } from '@shared/models/templates';

@Component({
	selector: 'hyr-email-template-preview',
	templateUrl: './email-template-preview.component.html',
	styleUrls: ['./email-template-preview.component.scss'],
})
export class EmailTemplatePreviewComponent implements OnInit {
	@Output() exitPreviewClicked = new EventEmitter<any>();
	@Input() emailTemplateItemDetails: AlertTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
	};

	constructor() {}

	ngOnInit(): void {}

	exitPreview(): void {
		this.exitPreviewClicked.emit();
	}
}
