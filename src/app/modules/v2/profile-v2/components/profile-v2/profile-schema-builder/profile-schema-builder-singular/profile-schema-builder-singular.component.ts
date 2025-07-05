import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActionButtonClickedType, SchemaUtilsType } from '@shared/models/profile-schema-builder.model';
import { Profile } from '@shared/models/profile.model';
import { Schema } from '@shared/models/registration-form.model';
import { isVideo } from '@shared/utilities/download-file';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { decodeHtmlEntities } from '@shared/utilities/string';
import { CUSTOM_FIELDS } from '@shared/constants/profile';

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
	@Input() compositeField?: DynamicInput;
	@Input() canEdit?: boolean;
	@Input() compositeIndex = -1;
	@Input() INPUT_BUILDER_TYPES?: typeof INPUT_BUILDER_TYPES;
	@Output() actionButtonClicked = new EventEmitter<ActionButtonClickedType>();
	@Output() openModalButtonClicked = new EventEmitter<{ schema: Schema }>();
	seconderyInputsValues: string[] = [];
	CUSTOM_FIELDS = CUSTOM_FIELDS;
	currentLanguage = this.currentUserService.getCurrentLanguage();
	LANGUAGE = LANGUAGE;

	constructor(public currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		if (this.field.seconderyInputs) {
			this.initializeSeconderyInputValues();
		}
	}

	initializeSeconderyInputValues(): void {
		this.field.subLabel = this.field.subLabel ? ` (${this.field.subLabel})` : '';

		if (this.field.formatterKey === 'salary') {
			const value = this.fields[this.field.key];
			const currency = this.field.currency || '';
			this.fieldValue = `${currency} ${value}`;
		} else {
			this.fieldValue = this.fields?.[this.field.key];
		}

		this.field.seconderyInputs?.forEach(input => {
			input.subLabel = input.subLabel ? ` (${decodeHtmlEntities({ str: input.subLabel })})` : '';

			const value = this.fields[input.key];
			const currency = input.currency || '';

			const formatted =
				input?.formatterKey === 'salary'
					? `${currency} ${value}`
					: this.schemaUtils.pipe[input?.formatterKey || 'text'](value);

			this.seconderyInputsValues.push(formatted);
		});
	}

	openModalClicked(): void {
		const clonedSchema = { ...JSON.parse(JSON.stringify(this.schema)), fields: [this.field] };
		this.openModalButtonClicked.emit({ schema: clonedSchema });
	}
	checkIfVideo(fieldValue: string): boolean {
		if (fieldValue && typeof fieldValue === 'string') {
			return isVideo(fieldValue);
		}
		return false;
	}
	getProfileVideo(video: string): string {
		return apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(video));
	}

	decodeHtmlEntities(str: string): string {
		return decodeHtmlEntities({ str });
	}

	formatFieldValue({ fieldValue }: { fieldValue: string }) {
		const { config, type } = this.field || {};
		const { translationsPrefix, isConvertedCurrency } = config || {};
		const { SINGLE_CHOICES, MULTIPLE_CHOICES } = INPUT_BUILDER_TYPES;

		const isChoiceWithPrefix = translationsPrefix && [SINGLE_CHOICES, MULTIPLE_CHOICES].includes(type);

		// no need to check from dropdown list because we use custom schema pipe for it ...
		const prefix = isChoiceWithPrefix ? `${translationsPrefix}.` : '';
		const value = isConvertedCurrency ? this.decodeHtmlEntities(fieldValue) : fieldValue;

		return `${prefix}${value}`;
	}
}
