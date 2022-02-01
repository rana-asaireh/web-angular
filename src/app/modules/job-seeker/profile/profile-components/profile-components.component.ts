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
	@Output() updated = new EventEmitter<any>();

	constructor() {}

	ngOnChanges(): void {}

	sectionUpdated(event: any): void {
		this.updated.emit(event);
	}
}
