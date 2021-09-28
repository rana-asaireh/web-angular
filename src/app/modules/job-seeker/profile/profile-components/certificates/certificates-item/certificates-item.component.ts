import { Component, Input, OnInit } from '@angular/core';
import { downloadFile } from '@shared/utilities/download-file';
import { FilesService } from '@shared/services/files.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-certificates-item',
	templateUrl: './certificates-item.component.html',
	styleUrls: ['./certificates-item.component.scss'],
})
export class CertificatesItemComponent implements OnInit {
	@Input() field = { certificate: '', institute_name: '', start_date: '', end_date: '', document: '' };

	constructor(private filesService: FilesService, public translateService: TranslateService) {}
	getCertificate(): void {
		this.filesService.getFile(this.field.document).subscribe(res => {
			downloadFile(this.field.document, res);
		});
	}
	ngOnInit(): void {}
}
