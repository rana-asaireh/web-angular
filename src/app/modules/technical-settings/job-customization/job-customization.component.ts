import { Component, OnInit } from '@angular/core';
import { ExportableField, ExportableFieldsList } from '@shared/models/exportable-fields.model';
import { ActivatedRoute } from '@angular/router';
import { JOB_CUSTOMIZATION_TYPES } from '@shared/constants/general';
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
	fields: ExportableFieldsList = {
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
				.getJobFieldsTemplate({
					type: JOB_CUSTOMIZATION_TYPES?.[params?.id],
					status: this.STATUS,
					limit: this.LIMIT,
				})
				.subscribe(data => {
					this.fields = this.checkIfInviewsShouldBeInTheList({ exportableFieldsList: data });
				});
		});
	}

	onUpdate({
		includedList,
		excludedList,
	}: {
		includedList: ExportableField[];
		excludedList: ExportableField[];
	}): void {
		this.technicalSettingsService.updateJobFieldsTemplate({ includedList, excludedList }).subscribe(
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
		exportableFieldsList: ExportableFieldsList;
	}): ExportableFieldsList {
		if (!this.websiteSettings.getWebsiteSettings().inviews_settings.enabled) {
			exportableFieldsList.docs = exportableFieldsList.docs.filter(doc => {
				return doc.key !== this.INVIEWS_KEY;
			});
		}
		return exportableFieldsList;
	}
}
