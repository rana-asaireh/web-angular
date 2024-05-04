import { Component, Input } from '@angular/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SchemaUtilsType } from '@shared/models/profile-schema-builder.model';
import { Profile } from '@shared/models/profile.model';
import { Schema } from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-profile-schema-builder-double-tap',
	templateUrl: './profile-schema-builder-double-tap.component.html',
	styleUrls: ['./profile-schema-builder-double-tap.component.scss'],
})
export class ProfileSchemaBuilderDoubleTapComponent {
	constructor() {}
	@Input() schema!: Schema;
	@Input() fields!: Profile;
	@Input() field!: DynamicInput;
	@Input() schemaUtils!: SchemaUtilsType;
	@Input() fieldValue?: any;
	@Input() isComposite = false;
	@Input() compositeField?: DynamicInput;
	@Input() canEdit?: boolean;
	@Input() compositeIndex = -1;
	@Input() INPUT_BUILDER_TYPES?: typeof INPUT_BUILDER_TYPES;
}
