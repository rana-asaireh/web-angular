import { Component, Input, Output } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActionButtonClickedType, SchemaUtilsType } from '@shared/models/profile-schema-builder.model';
import { Profile } from '@shared/models/profile.model';
import { Schema } from '@shared/models/registration-form.model';
import { EventEmitter } from '@angular/core';

@Component({
	selector: 'hyr-profile-schema-builder-multiple-badged-values',
	templateUrl: './profile-schema-builder-multiple-badged-values.component.html',
	styleUrls: ['./profile-schema-builder-multiple-badged-values.component.scss'],
})
export class ProfileSchemaBuilderMultipleBadgedValuesComponent {
	@Input() schema!: Schema;
	@Input() fields!: Profile;
	@Input() field!: DynamicInput;
	@Input() schemaUtils!: SchemaUtilsType;
	@Input() fieldValue?: any;
	@Input() isComposite = false;
	@Input() compositeField?: DynamicInput;
	@Input() canEdit?: boolean;
	@Input() compositeIndex = -1;
	@Output() actionButtonClicked = new EventEmitter<ActionButtonClickedType>();
	@Output() openModalButtonClicked = new EventEmitter<{ schema: Schema }>();
	constructor() {}
	openModalClicked(): void {
		let cloned_schema = JSON.parse(JSON.stringify(this.schema));
		if (this.isComposite) {
			cloned_schema = { ...cloned_schema, fields: [this.compositeField] };
		} else {
			cloned_schema = { ...cloned_schema, fields: [this.field] };
		}
		this.openModalButtonClicked.emit({ schema: cloned_schema });
	}
}
