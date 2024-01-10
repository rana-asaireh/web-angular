import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Schema } from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-profile-schema-builder-custom-view-header',
	templateUrl: './profile-schema-builder-custom-view-header.component.html',
	styleUrls: ['./profile-schema-builder-custom-view-header.component.scss'],
})
export class ProfileSchemaBuilderCustomViewHeaderComponent {
	@Input() sectionTitle?: string;
	@Input() schema!: Schema;
	@Input() section: any;
	@Output() actionButtonClicked = new EventEmitter();
	constructor() {}
}
