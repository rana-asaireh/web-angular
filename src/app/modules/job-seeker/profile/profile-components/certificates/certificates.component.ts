import { CertificatesModalComponent } from './certificates-modal/certificates-modal.component';
import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-certificates',
	templateUrl: './certificates.component.html',
	styleUrls: ['./certificates.component.scss'],
})
export class CertificatesComponent extends ProfileBaseComponent {
	schema = {
		certificates: { existed: false, type: 'certificates' },
	};

	openModal(): void {
		super.openModal(CertificatesModalComponent, 'certificates');
	}
}
