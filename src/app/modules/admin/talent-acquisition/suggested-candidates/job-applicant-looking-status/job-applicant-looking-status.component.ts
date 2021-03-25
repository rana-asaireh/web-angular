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
	@Input() status = 5;
	label = '';
	classesArr = ['bg-body', 'bg-body', 'bg-body', 'bg-body', 'bg-body'];
	classText = '';
	constructor() {}

	ngOnInit(): void {
		if (this.status === 1) {
			this.label = 'talent_acquisition.not_looking_but_open';
			this.classText = 'text-danger';
			this.setClassesArr('bg-danger');
		} else if (this.status === 3) {
			this.label = 'talent_acquisition.casually_looking';
			this.classText = 'text-warning';
			this.setClassesArr('bg-warning');
		} else {
			this.label = 'talent_acquisition.actively_looking';
			this.classText = 'text-success';
			this.setClassesArr('bg-success');
		}
	}

	setClassesArr(classStr: string): void {
		for (let i = this.classesArr.length - 1; i >= this.classesArr.length - this.status; i--) {
			this.classesArr[i] = classStr;
		}
	}
}
