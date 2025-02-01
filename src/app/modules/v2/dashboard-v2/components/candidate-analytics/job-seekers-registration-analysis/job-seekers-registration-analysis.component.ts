import { Component, Input } from '@angular/core';
import { JobApplicationData, JobseekerData } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-job-seekers-registration-analysis',
	templateUrl: './job-seekers-registration-analysis.component.html',
	styleUrls: ['./job-seekers-registration-analysis.component.scss'],
})
export class JobSeekersRegistrationAnalysisComponent {
	@Input() jobseekerData?: JobseekerData;
	@Input() jobApplicationData?: JobApplicationData;
}
