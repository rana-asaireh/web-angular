import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActionButtonClickedType, SchemaUtilsType } from '@shared/models/profile-schema-builder.model';
import { Profile } from '@shared/models/profile.model';
import { Schema } from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-profile-schema-builder-singular',
	templateUrl: './profile-schema-builder-singular.component.html',
	styleUrls: ['./profile-schema-builder-singular.component.scss'],
})
export class ProfileSchemaBuilderSingularComponent implements OnInit {
	@Input() schema!: Schema;
	@Input() fields!: Profile;
	@Input() field!: DynamicInput;
	@Input() schemaUtils!: SchemaUtilsType;
	@Input() fieldValue?: any;
	@Input() isComposite = false;
	@Output() actionButtonClicked = new EventEmitter<ActionButtonClickedType>();
	constructor() {}

	ngOnInit(): void {}
}
