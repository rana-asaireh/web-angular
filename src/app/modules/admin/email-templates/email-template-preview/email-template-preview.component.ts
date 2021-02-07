import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EmailTemplate } from '../../../../shared/models/email-templates';

@Component({
	selector: 'hyr-email-template-preview',
	templateUrl: './email-template-preview.component.html',
	styleUrls: ['./email-template-preview.component.scss'],
})
export class EmailTemplatePreviewComponent implements OnInit {
	@Output() exitPreviewClicked = new EventEmitter<any>();
	@Input() emailTemplateItemDetails: EmailTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		variables: [],
	};

	constructor() {}

	ngOnInit(): void {}

	exitPreview(): void {
		this.exitPreviewClicked.emit();
	}
}
