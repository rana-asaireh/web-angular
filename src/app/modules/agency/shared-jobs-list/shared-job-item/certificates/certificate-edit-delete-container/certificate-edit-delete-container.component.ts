import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Certificate } from '@shared/models/certificate.model';

@Component({
	selector: 'hyr-certificate-edit-delete-container',
	templateUrl: './certificate-edit-delete-container.component.html',
	styleUrls: ['./certificate-edit-delete-container.component.scss'],
})
export class CertificateEditDeleteContainerComponent {
	@Input() certificates?: Certificate[];
	@Output() editCertificateClicked = new EventEmitter();
	@Output() deleteCertificateClicked = new EventEmitter();

	constructor() {}
}
