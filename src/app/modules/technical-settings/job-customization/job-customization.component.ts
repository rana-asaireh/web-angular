import { Component, OnInit } from '@angular/core';
import { ExportableField, ExportableFieldsList } from '@shared/models/exportable-fields.model';
import { ActivatedRoute } from '@angular/router';
import { JOB_CUSTOMIZATION_TYPES } from '@shared/constants/general';
import { TechnicalSettingsService } from '../services/technical-settings.service';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-job-customization',
	templateUrl: './job-customization.component.html',
	styleUrls: ['./job-customization.component.scss'],
})
export class JobCustomizationComponent implements OnInit {
	STATUS = 'active';
	LIMIT = 4000;
	KEY_TO_FILTER_ON = 'is_visible';
	fields: ExportableFieldsList = {
		limit: 5,
		totalDocs: 1,
		totalPages: 1,
		docs: [
			{
				_id: '1',
				name: 'bla',
				order: 1,
				is_exportable: true,
				select: true,
				deleted: false,
				label: 'bla',
				extra: false,
				translations: {
					EN: { job_post: 'mz', job_seeker: 'ls' },
					AR: { job_post: 'mz', job_seeker: 'ls' },
				},
			},
		],
	};
	constructor(
		private router: ActivatedRoute,
		private technicalSettingsService: TechnicalSettingsService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.router.params.subscribe(params => {
			this.technicalSettingsService
				.getJobFieldsTemplate({
					type: JOB_CUSTOMIZATION_TYPES?.[params?.id],
					status: this.STATUS,
					limit: this.LIMIT,
				})
				.subscribe(data => {
					this.fields = data;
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
				this.toastService.show('technical_settings.updated_successfully');
			},
			() => {},
		);
	}
}
