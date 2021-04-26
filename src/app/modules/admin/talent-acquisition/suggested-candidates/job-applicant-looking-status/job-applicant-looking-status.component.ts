import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-applicant-looking-status',
	templateUrl: './job-applicant-looking-status.component.html',
	styleUrls: ['./job-applicant-looking-status.component.scss'],
})
export class JobApplicantLookingStatusComponent implements OnInit {
	// 1 => Not Looking But Open
	// 3 => Casually Looking
	// 5 => Actively Looking
	@Input() loginDate!: any;
	label = '';
	classesArr = ['bg-body', 'bg-body', 'bg-body', 'bg-body', 'bg-body'];
	classText = '';
	status = 0;
	constructor() {}

	ngOnInit(): void {
		if (this.loginDate) {
			const currentTime: any = new Date().getTime();
			const loginDate = new Date(this.loginDate).getTime();
			const timeDiff = (currentTime - loginDate) / (1000 * 3600 * 24);
			if (timeDiff > 90) {
				this.label = 'talent_acquisition.not_looking_but_open';
				this.classText = 'text-danger';
				this.status = 1;
				this.setClassesArr('bg-danger');
			} else if (timeDiff > 30) {
				this.label = 'talent_acquisition.casually_looking';
				this.classText = 'text-warning';
				this.status = 3;
				this.setClassesArr('bg-warning');
			} else {
				this.label = 'talent_acquisition.actively_looking';
				this.classText = 'text-success';
				this.status = 5;
				this.setClassesArr('bg-success');
			}
		}
	}

	setClassesArr(classStr: string): void {
		for (let i = this.classesArr.length - 1; i >= this.classesArr.length - this.status; i--) {
			this.classesArr[i] = classStr;
		}
	}
}
