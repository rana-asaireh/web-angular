import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';
import { Schema } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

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
	@Input() schemaUtils!: any;
	@Input() allFieldsArray: any[] = [];
	@Output() editModalClicked = new EventEmitter();
	@Output() actionClicked = new EventEmitter();
	Array = Array;
	constructor(public modalService: NgbModal, private websiteSettingsService: WebsiteSettingsService) {}
	ngOnChanges(): void {
		if (this.schemas && this.fields) {
			this.addCustomSection();
			this.schemas.forEach(schema => {
				schema.fields.forEach(field => {
					if (field.children?.length) {
						field.children.forEach(childField => {
							if (childField && childField.dataSource) {
								this.schemaUtils?.dataSource?.[childField.dataSource](childField);
							}
							this.addDependencies(childField);
							if (field.children?.length) {
								field.children = this.checkIfFieldShouldBeRemoved(childField, field.children);
							}
						});
					} else {
						if (field && field.dataSource) {
							this.schemaUtils?.dataSource?.[field.dataSource](field);
						}
						this.addDependencies(field);
						schema.fields = this.checkIfFieldShouldBeRemoved(field, schema.fields);
					}
				});
			});
		}
	}

	findFieldValue(key: string, section?: string): any {
		let value = this.fields?.[key];
		if (!value && section) {
			value = this.checkIfSectionExists(section);
		}
		return value;
	}

	checkIfSectionExists(section?: string): any {
		if (section && this.fields?.[section]) {
			return this.fields?.[section];
		}
		return null;
	}

	openModal(schema: Schema): void {
		this.editModalClicked.emit({ schema });
	}

	actionButtonClicked(actionKey?: string, fileKey?: string) {
		this.actionClicked.emit({ actionKey, fileKey });
	}

	addCustomSection(): void {
		this.schemas = this.schemas.filter(schema => schema.title !== 'job_seeker.other_information');
		if (this.customSection.length) {
			const other_information_schema: Schema = {
				title: 'job_seeker.other_information',
				fields: [],
				apiCallKey: 'customSection',
			};
			this.customSection.forEach(section => {
				section.fields.forEach(field => {
					field.formatterKey = this.schemaUtils?.pipe?.[field.type] ? `${field.type}` : 'text';
					other_information_schema.fields.push(field);
				});
			});
			this.schemas.push(other_information_schema);
		}
	}

	addDependencies(field: DynamicInput): void {
		this.allFieldsArray.forEach(registrationField => {
			if (field.key === registrationField.key) {
				field.dependency = registrationField.dependency;
				field._id = registrationField?._id;
			}
		});
	}

	checkIfHiddenField(key: string): boolean {
		return this.websiteSettingsService.isHiddenField(key);
	}

	checkIfFieldShouldBeRemoved(field: DynamicInput, fields: DynamicInput[]): DynamicInput[] {
		let shouldBeKept = false;
		if (field.schemaConfig?.fieldVisibiltyDependsOn === FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS) {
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
}
