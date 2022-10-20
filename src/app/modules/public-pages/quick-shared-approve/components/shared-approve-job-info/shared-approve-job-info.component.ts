import { Component, Input } from '@angular/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';

@Component({
	selector: 'hyr-shared-approve-job-info',
	templateUrl: './shared-approve-job-info.component.html',
	styleUrls: ['./shared-approve-job-info.component.scss'],
})
export class SharedApproveJobInfoComponent {
	@Input() jobPost!: JobPostGETModel;

	constructor(private translateFieldService: TranslateFieldService) {}

	getFieldTranslation(item: any): string {
		return this.translateFieldService.translateField(item, 'name');
	}
}
