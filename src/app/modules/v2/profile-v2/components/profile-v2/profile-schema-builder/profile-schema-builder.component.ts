import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Schema } from '@shared/models/registration-form.model';
import { isObject } from '@shared/scripts/ng-select/value-utils';
import { ProfileInfoModalComponent } from '../profile-info-modal/profile-info-modal.component';

@Component({
	selector: 'hyr-profile-schema-builder',
	templateUrl: './profile-schema-builder.component.html',
	styleUrls: ['./profile-schema-builder.component.scss'],
})
export class ProfileSchemaBuilderComponent implements OnInit {
	@Input() schemas!: Schema[];
	@Input() fields: any;
	@Input() websiteSettings: any;
	constructor(public modalService: NgbModal) {}

	ngOnInit(): void {}
	findFieldValue(key: string, section?: string): any {
		let value = this.fields?.[key];
		if (!value && section) {
			value = this.fields?.[section]?.[0]?.[key];
		}
		if (!isObject(value) && value !== undefined && value !== null) {
			return value;
		}

		return value?.translations?.EN?.job_seeker || value?.name || 'N/A';
	}

	openModal(schema: any): void {
		const modal = this.modalService.open(ProfileInfoModalComponent, { size: 'xl' });
		modal.componentInstance.schema = schema;
		modal.componentInstance.fields = JSON.parse(JSON.stringify(this.fields));
		modal.componentInstance.websiteSettings = this.websiteSettings;
	}
}
