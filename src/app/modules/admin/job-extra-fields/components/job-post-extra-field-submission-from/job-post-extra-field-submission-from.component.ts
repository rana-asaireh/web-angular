import { Component } from '@angular/core';
import { JobExtraFieldsService } from '../../service/job-extra-fields.service';
// import { REDIRECT_AFTER_TIME } from '@shared/constants/general';

@Component({
	selector: 'hyr-job-post-extra-field',
	templateUrl: './job-post-extra-field-submission-from.component.html',
	styleUrls: ['./job-post-extra-field-submission-from.component.scss'],
})
export class JobPostExtraFieldSubmissionFromComponent {
	constructor(public jobExtraFieldsService: JobExtraFieldsService) {}

	// onActionSuccess({ message }: { message: string; value?: string }): void {
	// 	this.toastService.show(this.translateService.instant(message), {
	// 		classname: 'bg-success text-light',
	// 	});
	// 	setTimeout(() => {
	// 		this.router.navigate(['/admin/job-extra-fields']);
	// 	}, REDIRECT_AFTER_TIME);
	// }
}
