import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-job-post-number',
	templateUrl: './job-post-number.component.html',
	styleUrls: ['./job-post-number.component.scss'],
})
export class JobPostNumberComponent {
	@Input() jobPostNumber: number | undefined;
	@Input() clickabil = false;
	@Output() viewApplication = new EventEmitter<string>();
}
