import { CertificatesModalComponent } from './certificates-modal/certificates-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
import { Component, Input } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-certificates',
	templateUrl: './certificates.component.html',
	styleUrls: ['./certificates.component.scss'],
})
export class CertificatesComponent extends ProfileBaseComponent {
	@Input() extendedFields: DynamicInput[] = [];
	schema = {
		certificates: { existed: false, type: 'certificates' },
	};

	openModal(): void {
		super.openModal(CertificatesModalComponent, 'certificates', [], this.extendedFields);
	}
}
