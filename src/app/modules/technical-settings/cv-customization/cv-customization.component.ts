import { Component, OnInit } from '@angular/core';
import { ExportableField, ExportableFieldsList } from '@shared/models/exportable-fields.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { FIELD_CUSTOMIZATION_TYPES } from '@shared/constants/general';

@Component({
	selector: 'hyr-cv-customization',
	templateUrl: './cv-customization.component.html',
	styleUrls: ['./cv-customization.component.scss'],
})
export class CvCustomizationComponent implements OnInit {
	STATUS = 'active';
	LIMIT = 4000;
	KEY_TO_FILTER_ON = 'is_visible';
	fields: ExportableFieldsList = {
		limit: 5,
		totalDocs: 1,
		totalPages: 1,
		docs: [],
	};
	constructor(private toastService: ToastService, private technicalSettingsService: TechnicalSettingsService) {}

	ngOnInit(): void {
		this.fields = { ...this.fields, docs: [] };
		this.technicalSettingsService
			.getFieldsTemplate({
				type: FIELD_CUSTOMIZATION_TYPES?.cv,
				status: this.STATUS,
				limit: this.LIMIT,
			})
			.subscribe(data => {
				this.fields = data;
			});
	}

	onUpdate({
		includedList,
		excludedList,
	}: {
		includedList: ExportableField[];
		excludedList: ExportableField[];
	}): void {
		this.technicalSettingsService.updateFieldsTemplate({ includedList, excludedList }).subscribe(
			() => {
				this.toastService.show('technical_settings.updated_successfully', {
					classname: 'bg-success text-light',
				});
			},
			() => {},
		);
	}
}
