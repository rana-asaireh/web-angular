import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-job-details',
	templateUrl: './job-details.component.html',
	styleUrls: ['./job-details.component.scss'],
})
export class JobDetailsComponent {
	@Input() isMultiEmployer = false;
}
