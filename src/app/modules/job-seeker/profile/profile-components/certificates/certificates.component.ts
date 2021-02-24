import { Profile } from './../../../../../shared/models/profile.model';
import { Component, Input, OnChanges } from '@angular/core';

@Component({
	selector: 'hyr-certificates',
	templateUrl: './certificates.component.html',
	styleUrls: ['./certificates.component.scss'],
})
export class CertificatesComponent implements OnChanges {
	@Input() fields: Profile | undefined;
	certificates: any[] = [];
	constructor() {}

	ngOnChanges(): void {
		if (this.fields && this.fields?.certificates) {
			this.certificates = this.fields.certificates;
		}
	}
}
