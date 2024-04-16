import { Component, OnInit } from '@angular/core';
import { ExportableFieldsList } from '@shared/models/exportable-fields.model';

@Component({
	selector: 'hyr-job-customization',
	templateUrl: './job-customization.component.html',
	styleUrls: ['./job-customization.component.scss'],
})
export class JobCustomizationComponent implements OnInit {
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
	constructor() {}

	ngOnInit(): void {}
}
