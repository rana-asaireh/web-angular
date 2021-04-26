import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-applicant-looking-status',
	templateUrl: './job-applicant-looking-status.component.html',
	styleUrls: ['./job-applicant-looking-status.component.scss'],
})
export class JobApplicantLookingStatusComponent implements OnInit {
	@Input() loginDate!: any;
	label = '';
	classesArr = ['bg-body', 'bg-body', 'bg-body', 'bg-body', 'bg-body'];
	classText = '';
	status = 0;
	constructor() {}

	ngOnInit(): void {
		this.calculateStatus();
	}
	calculateStatus(): void {
		if (this.loginDate) {
			const currentTime: any = new Date().getTime();
			const loginDate = new Date(this.loginDate).getTime();
			// calculate time difference in milliseconds then get the total days as result
			const timeDiff = (currentTime - loginDate) / (1000 * 3600 * 24);
			if (timeDiff > 90) {
				// Not Looking But Open: Last login before 90 days
				this.label = 'talent_acquisition.not_looking_but_open';
				this.classText = 'text-danger';
				this.status = 1;
				this.setClassesArr('bg-danger');
			} else if (timeDiff > 30) {
				// Casually Looking: Last login between 30 to 90 days
				this.label = 'talent_acquisition.casually_looking';
				this.classText = 'text-warning';
				this.status = 3;
				this.setClassesArr('bg-warning');
			} else {
				// Actively Looking: last login less than 30 days
				this.label = 'talent_acquisition.actively_looking';
				this.classText = 'text-success';
				this.status = 5;
				this.setClassesArr('bg-success');
			}
		}
	}
	setClassesArr(classStr: string): void {
		// fill status bars depending on the status value
		for (let i = this.classesArr.length - 1; i >= this.classesArr.length - this.status; i--) {
			this.classesArr[i] = classStr;
		}
	}
}
