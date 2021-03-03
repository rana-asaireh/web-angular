import { ProfileService } from './../../../services/profile.service';
import { Component, Input, OnInit } from '@angular/core';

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
			const a = document.createElement('a');
			const objectUrl = URL.createObjectURL(res);
			a.href = objectUrl;
			a.download = this.field.document;
			a.click();
			URL.revokeObjectURL(objectUrl);
		});
	}
	ngOnInit(): void {}
}
