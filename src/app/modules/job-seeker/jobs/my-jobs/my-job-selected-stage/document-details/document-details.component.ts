import { Component, Input, OnInit } from '@angular/core';
import { Detail, ListItem } from '@shared/models/applicant';

@Component({
	selector: 'hyr-document-details',
	templateUrl: './document-details.component.html',
	styleUrls: ['./document-details.component.scss'],
})
export class DocumentDetailsComponent implements OnInit {
	@Input() document!: ListItem;
	status!: Detail;

	constructor() {}

	ngOnInit(): void {
		this.status = this.document.details[this.document.details.length - 1];
	}
}
