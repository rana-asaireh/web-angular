import { Component, Input, Output } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SchemaUtilsType } from '@shared/models/profile-schema-builder.model';
import { Profile } from '@shared/models/profile.model';
import { Schema } from '@shared/models/registration-form.model';
import { EventEmitter } from '@angular/core';

@Component({
	selector: 'hyr-profile-schema-builder-multiple',
	templateUrl: './profile-schema-builder-multiple.component.html',
	styleUrls: ['./profile-schema-builder-multiple.component.scss'],
})
export class ProfileSchemaBuilderMultipleComponent {
	@Input() schema!: Schema;
	@Input() fields!: Profile;
	@Input() field!: DynamicInput;
	@Input() schemaUtils!: SchemaUtilsType;
	@Input() fieldValue?: any;
	@Input() canEdit?: boolean;
	@Output() openModalClicked = new EventEmitter<{ schema: Schema }>();
	constructor() {}
}
