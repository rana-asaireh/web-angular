import { Component, OnInit } from '@angular/core';
import { ExportableField, IncludedExecludedFieldsList } from '@shared/models/exportable-fields.model';
import { ActivatedRoute } from '@angular/router';
import { FIELD_CUSTOMIZATION_TYPES } from '@shared/constants/general';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-job-customization',
	templateUrl: './job-customization.component.html',
	styleUrls: ['./job-customization.component.scss'],
})
export class JobCustomizationComponent implements OnInit {
	STATUS = 'active';
	LIMIT = 4000;
	KEY_TO_FILTER_ON = 'is_visible';
	INVIEWS_KEY = 'inviews';
	fields: IncludedExecludedFieldsList = {
		limit: 5,
		totalDocs: 1,
		totalPages: 1,
		docs: [],
	};
	constructor(
		private router: ActivatedRoute,
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
		private websiteSettings: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.router.params.subscribe(params => {
			this.fields = { ...this.fields, docs: [] };
			this.technicalSettingsService
				.getFieldsTemplate({
					type: FIELD_CUSTOMIZATION_TYPES?.[params?.id],
					status: this.STATUS,
					limit: this.LIMIT,
				})
				.subscribe(data => {
					this.fields = this.checkIfInviewsShouldBeInTheList({ exportableFieldsList: data });
				});
		});
	}

	onUpdateFields({
		includedList,
		excludedList,
	}: {
		includedList: ExportableField[];
		excludedList: ExportableField[];
	}): void {
		const disabledList: ExportableField[] = [...includedList, ...excludedList].filter(field => field.disabled);
		this.technicalSettingsService.updateFieldsTemplate({ includedList, excludedList, disabledList }).subscribe(
			() => {
				this.toastService.show('technical_settings.updated_successfully', {
					classname: 'bg-success text-light',
				});
			},
			() => {},
		);
	}

	checkIfInviewsShouldBeInTheList({
		exportableFieldsList,
	}: {
		exportableFieldsList: IncludedExecludedFieldsList;
	}): IncludedExecludedFieldsList {
		if (!this.websiteSettings.getWebsiteSettings().inviews_settings.enabled) {
			exportableFieldsList.docs = exportableFieldsList.docs.filter(doc => {
				return doc.key !== this.INVIEWS_KEY;
			});
		}
		return exportableFieldsList;
	}
}
