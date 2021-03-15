import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';

@Component({
	selector: 'hyr-job-post-pretty-status',
	templateUrl: './job-post-pretty-status.component.html',
	styleUrls: ['./job-post-pretty-status.component.scss'],
})
export class JobPostPrettyStatusComponent implements OnInit, OnChanges {
	@Input() status = '';
	statusTextArr: string[] = [];
	statusClass = '';

	constructor() {}

	ngOnInit(): void {
		this.styleStatus();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.status) {
			this.styleStatus();
		}
	}

	styleStatus(): void {
		this.statusTextArr = this.status ? this.status.split(' - ') : [];
		if (this.statusTextArr.length === 0) {
			return;
		}
		this.statusTextArr[0] = this.statusTextArr[0] + ' - ';
		if (this.statusTextArr[1] === 'Pending') {
			this.statusClass = 'text-warning';
		} else if (this.statusTextArr[1] === 'Approved' || this.statusTextArr[1] === 'Active') {
			this.statusClass = 'text-success';
		} else if (this.statusTextArr[1] === 'Rejected' || this.statusTextArr[1] === 'Expired') {
			this.statusClass = 'text-danger';
		} else {
			this.statusClass = 'text-headings opacity-3';
		}
	}
}
