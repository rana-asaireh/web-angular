import { Component } from '@angular/core';
import { JobExtraFieldsService } from '../../service/job-extra-fields.service';

@Component({
	selector: 'hyr-job-post-extra-field',
	templateUrl: './job-post-extra-field-submission-from.component.html',
	styleUrls: ['./job-post-extra-field-submission-from.component.scss'],
})
export class JobPostExtraFieldSubmissionFromComponent {
	constructor(public jobExtraFieldsService: JobExtraFieldsService) {}
}
