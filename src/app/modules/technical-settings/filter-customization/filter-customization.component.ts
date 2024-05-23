import { Component, OnInit } from '@angular/core';
import { ExportableField, IncludedExecludedFieldsList } from '@shared/models/exportable-fields.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { FIELD_CUSTOMIZATION_TYPES } from '@shared/constants/general';
import { ActivatedRoute } from '@angular/router';

@Component({
	selector: 'hyr-filter-customization',
	templateUrl: './filter-customization.component.html',
	styleUrls: ['./filter-customization.component.scss'],
})
export class FilterCustomizationComponent implements OnInit {
	API_STATUS_PARAM = 'active';
	API_LIMIT_PARAM = 4000;
	KEY_TO_FILTER_ON = 'is_visible';
	fields: IncludedExecludedFieldsList = {
		limit: 5,
		totalDocs: 1,
		totalPages: 1,
		docs: [],
	};

	constructor(
		private toastService: ToastService,
		private technicalSettingsService: TechnicalSettingsService,
		private router: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.getFieldsTemplate();
	}

	onUpdateFields({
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

	getFieldsTemplate() {
		this.router.params.subscribe(params => {
			this.fields = { ...this.fields, docs: [] };
			this.technicalSettingsService
				.getFieldsTemplate({
					type: FIELD_CUSTOMIZATION_TYPES?.[params?.id],
					status: this.API_STATUS_PARAM,
					limit: this.API_LIMIT_PARAM,
				})
				.subscribe(data => {
					this.fields = data;
				});
		});
	}
}
