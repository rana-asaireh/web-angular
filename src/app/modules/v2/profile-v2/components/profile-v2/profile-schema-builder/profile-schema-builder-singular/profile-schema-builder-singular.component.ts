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
import { TranslateService } from '@ngx-translate/core';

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

	constructor(public currentUserService: CurrentUserService, private translate: TranslateService) {}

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

	getDropdownValue(): string {
		if (this.field.multiple) {
			return (
				this.fieldValue
					?.map(({ job_seeker }: { job_seeker: string }) =>
						this.getTranslatedDropDownValue({ value: job_seeker }),
					)
					.join(this.translate.instant('others.comma_v4')) || '-'
			);
		}
		return this.getTranslatedDropDownValue({ value: this.fieldValue?.job_seeker });
	}

	// Return the translated value if it exists.
	// If no translation is found (i.e., translationKey === translatedValue),
	// fall back to the original value without the prefix.
	private getTranslatedDropDownValue = ({ value }: { value: string }): string => {
		if (!value) {
			return '-';
		}
		const translationKey = `${this.field?.config?.translationsPrefix}.${value}`;
		const translatedValue = this.translate.instant(translationKey);

		if (translatedValue && translatedValue !== translationKey) {
			return translatedValue;
		}
		return value;
	};
}
