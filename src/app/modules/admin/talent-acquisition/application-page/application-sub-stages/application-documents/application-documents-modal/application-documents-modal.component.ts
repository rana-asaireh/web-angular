import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ApplicantDocument } from '@shared/models/applicant';

@Component({
	selector: 'hyr-application-documents-modal',
	templateUrl: './application-documents-modal.component.html',
	styleUrls: ['./application-documents-modal.component.scss'],
})
export class ApplicationDocumentsModalComponent implements OnInit {
	@Input() documents: ApplicantDocument[] = [];

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}
