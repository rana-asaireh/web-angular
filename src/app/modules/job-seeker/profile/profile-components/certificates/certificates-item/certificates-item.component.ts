import { ProfileService } from './../../../services/profile.service';
import { Component, Input, OnInit } from '@angular/core';
import { downloadFile } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-certificates-item',
	templateUrl: './certificates-item.component.html',
	styleUrls: ['./certificates-item.component.scss'],
})
export class CertificatesItemComponent implements OnInit {
	@Input() field = { certificate: '', institute_name: '', start_date: '', end_date: '', document: '' };

	constructor(private profileService: ProfileService) {}
	getCertificate(): void {
		this.profileService.getFile(this.field.document).subscribe(res => {
			downloadFile(this.field.document, res);
		});
	}
	ngOnInit(): void {}
}
