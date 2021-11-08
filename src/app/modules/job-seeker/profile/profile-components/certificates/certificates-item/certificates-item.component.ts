import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-certificates-item',
	templateUrl: './certificates-item.component.html',
	styleUrls: ['./certificates-item.component.scss'],
})
export class CertificatesItemComponent implements OnInit {
	@Input() field = { certificate: '', institute_name: '', start_date: '', end_date: '', document: '' };

	constructor(public translateService: TranslateService) {}
	getCertificate(): void {
		downloadFileUsingBlob(apiPaths.files.getFile.replace('{file_key}', this.field.document), this.field.document);
	}
	ngOnInit(): void {}
}
