import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { EmailTemplate } from '../../../../../shared/models/email-templates';

@Component({
	selector: 'hyr-email-templates-side-menu',
	templateUrl: './side-menu.component.html',
	styleUrls: ['./side-menu.component.scss'],
})
export class SideMenuComponent implements OnInit, OnChanges {
	@Input() emailTemplatesList: EmailTemplate[] = [];

	constructor() {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		console.log(this.emailTemplatesList);
	}
}
