import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormSection } from '@shared/models/registration-form.model';
@Component({
	selector: 'hyr-profile-components',
	templateUrl: './profile-components.component.html',
	styleUrls: ['./profile-components.component.scss'],
})
export class ProfileComponentsComponent implements OnChanges {
	@Input() fields: Profile | undefined;
	@Input() customSections: RegistrationFormSection[] = [];
	@Input() extendedFields: any;
	@Output() updated = new EventEmitter<any>();

	constructor() {}

	ngOnChanges(): void {
		this.fields = { ...JSON.parse(JSON.stringify(this.fields)) };
		this.extendedFields = { ...JSON.parse(JSON.stringify(this.extendedFields)) };
	}

	sectionUpdated(event: any): void {
		this.updated.emit(event);
	}
}
