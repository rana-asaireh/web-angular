import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { downloadFile } from '@shared/utilities/download-file';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-certificates-item',
	templateUrl: './certificates-item.component.html',
	styleUrls: ['./certificates-item.component.scss'],
})
export class CertificatesItemComponent implements OnInit {
	@Input() field = { certificate: '', institute_name: '', start_date: '', end_date: '', document: '' };
	@Input() extendedFields: DynamicInput[] = [];

	constructor(public translateService: TranslateService) {}

	getCertificate(): void {
		downloadFile(
			apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.field.document)),
			this.field.document,
		);
	}

	ngOnInit(): void {}
}
