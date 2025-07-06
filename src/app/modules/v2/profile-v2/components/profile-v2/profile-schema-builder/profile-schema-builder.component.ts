import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { COMPOSITE } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActionButtonClickedType, SchemaUtilsType } from '@shared/models/profile-schema-builder.model';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormExtendedFields, Schema } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CUSTOM_FIELDS } from '@shared/constants/profile';

@Component({
	selector: 'hyr-profile-schema-builder',
	templateUrl: './profile-schema-builder.component.html',
	styleUrls: ['./profile-schema-builder.component.scss'],
})
export class ProfileSchemaBuilderComponent implements OnChanges {
	@Input() schemas!: Schema[];
	@Input() fields!: Profile;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isLoading = false;
	@Input() canEdit = false;
	@Input() customSection: Schema[] = [];
	@Input() schemaUtils!: SchemaUtilsType;
	@Input() allFieldsArray: DynamicInput[] = [];
	@Input() activeSectionIndex?: number = undefined;
	@Input() extendedFields?: RegistrationFormExtendedFields;
	@Output() editModalClicked = new EventEmitter();
	@Output() actionClicked = new EventEmitter();
	Array = Array;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	COMPOSITE = COMPOSITE;
	CUSTOM_FIELDS = CUSTOM_FIELDS;
	constructor(public modalService: NgbModal, private websiteSettingsService: WebsiteSettingsService) {}

	ngOnChanges(): void {
		if (this.schemas && this.fields) {
			if (this.customSection.length) {
				this.addCustomSection();
			}
			this.initSchemaFields();
		}
	}

	findFieldValue(key: string, section?: string): unknown {
		let value = this.fields?.[key];

		if (section && this.fields?.[section]) {
			value = this.fields?.[section]?.[key] || value;
		}
		if (!value && section) {
			value = this.checkIfSectionExists(section);
		}

		return value;
	}

	checkIfSectionExists(section?: string): unknown {
		if (section && this.fields?.[section]) {
			return this.fields?.[section];
		}
		return null;
	}

	setFieldValue(key: string, newValue: unknown, section?: string): void {
		const value = this.fields?.[key];
		if (!value && section && this.fields?.[section]) {
			this.fields[section] = newValue;
		} else {
			this.fields[key] = newValue;
		}
	}

	openModal(schema: Schema, index: number): void {
		this.editModalClicked.emit({ schema, index });
	}

	actionButtonClicked(event: ActionButtonClickedType): void {
		this.actionClicked.emit({ actionKey: event.action, fileKey: event.fieldValue });
	}

	addCustomSection(): void {
		const customSectionIndex = this.schemas.findIndex(schema => schema.title === 'job_seeker.other_information');
		if (customSectionIndex === -1) {
			const otherInformationSectionSchema: Schema = {
				title: 'job_seeker.other_information',
				fields: [],
				apiCallKey: 'customSection',
				editModalButtonType: 'perCard',
				section: CUSTOM_FIELDS,
			};
			this.customSection.forEach(section => {
				section.fields.forEach(field => {
					field.formatterKey = this.getFormatterKey({ field });
					if (field.children?.length) {
						field.children?.forEach(childField => {
							childField.formatterKey = this.getFormatterKey({ field: childField });
						});
					}
					otherInformationSectionSchema.fields.push(field);
				});
			});
			this.schemas.push(otherInformationSectionSchema);
		} else {
			this.schemas[customSectionIndex].fields = [];
			this.customSection.forEach(section => {
				section.fields.forEach(field => {
					field.formatterKey = this.getFormatterKey({ field });
					if (field.children?.length) {
						field.children?.forEach(childField => {
							childField.formatterKey = this.getFormatterKey({ field: childField });
						});
					}
					this.schemas?.[customSectionIndex]?.fields.push(field);
				});
			});
		}
	}

	getFormatterKey({ field }: { field: DynamicInput }): string {
		return this.schemaUtils?.pipe?.[field.type] ? `${field.type}` : 'text';
	}

	addDependencies(field: DynamicInput, currentSection?: string): void {
		this.allFieldsArray.forEach((registrationField: DynamicInput & { sectionKey?: string }) => {
			if (field.key === registrationField.key && registrationField?.sectionKey === currentSection) {
				field.dependency = registrationField.dependency;
				field._id = registrationField?._id;
				field.config = { ...field.config, addTag: registrationField.config?.addTag };
			}
		});
		if (field.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES) {
			field.config = { ...field.config, withDeleted: true };
		}
		if (!field.dependency?.length) {
			field.dependency = [];
		}
	}

	shouldShowCustomFiledSection({ field }: { field: DynamicInput }): boolean {
		if (field?.children?.length) {
			return field.children.some((child: DynamicInput) => !child?.isHiddenByCompoField);
		} else {
			return !field?.isHiddenByCompoField;
		}
	}

	checkIfHiddenField(key: string): boolean {
		return this.websiteSettingsService.isHiddenField(key);
	}

	checkIfFieldShouldBeRemoved(field: DynamicInput, fields: DynamicInput[]): DynamicInput[] {
		let shouldBeKept = false;
		if (field.schemaConfig?.fieldVisibilityDependsOn === FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS) {
			const keys = field.schemaConfig?.dependsOnWebsiteSettingKeys?.map((key: string) => {
				return this.websiteSettings?.[key];
			});
			if (keys && keys.length && field?.schemaConfig?.dependsOnWebsiteSettingKeys) {
				shouldBeKept = keys.every((value: boolean) => value);
			}
			if (!shouldBeKept) {
				fields = fields.filter(subField => subField.key !== field.key);
			}
		}
		return fields;
	}

	initSchemaFields(): void {
		let schemasToBeLooped = this.schemas;
		if (this.activeSectionIndex !== undefined && this.activeSectionIndex >= 0) {
			schemasToBeLooped = [this.schemas?.[this.activeSectionIndex]];
		}
		schemasToBeLooped.forEach(schema => {
			schema.fields.forEach(field => {
				if (field.children?.length) {
					if (this.extendedFields && this.extendedFields?.[field.key]) {
						field.children = [...field.children, ...this.extendedFields?.[field.key]];
					}
					field.children.forEach(childField => {
						if (this.canEdit && childField && childField.dataSource) {
							this.schemaUtils?.dataSource?.[childField.dataSource](childField);
						}
						this.addDependencies(childField, schema?.section);
						if (field.children?.length) {
							field.children = this.checkIfFieldShouldBeRemoved(childField, field.children);
						}
						if (this.schemaUtils.changeApiValue?.[childField.key]) {
							this.setFieldValue(
								childField.key,
								this.schemaUtils.changeApiValue?.[childField.key]?.(
									this.findFieldValue(childField.key, schema?.section),
								),
								schema?.section,
							);
						}
					});
				} else {
					if (this.canEdit && field && field.dataSource) {
						this.schemaUtils?.dataSource?.[field.dataSource](field);
					}
					this.addDependencies(field, schema?.section);
					schema.fields = this.checkIfFieldShouldBeRemoved(field, schema.fields);
					if (this.schemaUtils.changeApiValue?.[field.key]) {
						this.setFieldValue(
							field.key,
							this.schemaUtils.changeApiValue?.[field.key]?.(
								this.findFieldValue(field.key, schema?.section),
							),
							schema?.section,
						);
					}
				}
			});
		});
	}

	checkIfEmpty(
		inputs: string[],
		fields: {
			title?: string;
			fields: string[];
			separator?: string;
			withSpacing?: string;
			formatterKey?: string;
			isList?: boolean;
		},
		section: string,
	): boolean {
		return !inputs.every(input => {
			const inputPipe = this.schemaUtils.pipe[fields?.formatterKey || 'text'];
			return ['-', 'N/A'].includes(
				fields?.formatterKey === 'date' ? inputPipe(input, section?.[input]) : inputPipe(section?.[input]),
			);
		});
	}

	openModalClicked({ schema, field, index }: { schema: Schema; field: DynamicInput; index: number }): void {
		const clonedSchema = { ...JSON.parse(JSON.stringify(schema)), fields: [field] };
		this.openModal(clonedSchema, index);
	}
}
