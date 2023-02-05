import { Component, Input } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { Profile } from '@shared/models/profile.model';
import { Schema } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { downloadFile } from '@shared/utilities/download-file';
import { ProfileInfoModalComponent } from '../profile-info-modal/profile-info-modal.component';

@Component({
	selector: 'hyr-profile-schema-builder',
	templateUrl: './profile-schema-builder.component.html',
	styleUrls: ['./profile-schema-builder.component.scss'],
})
export class ProfileSchemaBuilderComponent {
	@Input() schemas!: Schema[];
	@Input() fields!: Profile;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isLoading = false;
	@Input() canEdit = false;
	Array = Array;
	constructor(public modalService: NgbModal) {}

	findFieldValue(key: string, section?: string): any {
		let value = this.fields?.[key];
		if (!value && section) {
			value = this.checkIfSectionExists(section);
		}
		return value;
	}

	checkIfSectionExists(section?: string): any {
		if (section && this.fields?.[section]) {
			return this.fields?.[section];
		}
		return null;
	}

	openModal(schema: any): void {
		const modal = this.modalService.open(ProfileInfoModalComponent, { size: 'xl' });
		modal.componentInstance.schema = schema;
		modal.componentInstance.fields = JSON.parse(JSON.stringify(this.fields));
		modal.componentInstance.websiteSettings = this.websiteSettings;
		modal.componentInstance.isLoading = this.isLoading;
	}

	downloadFile(fileKey: string): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey)), fileKey);
	}
}
