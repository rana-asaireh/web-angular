import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';

@Component({
	selector: 'hyr-info-section',
	templateUrl: './info-section.component.html',
	styleUrls: ['./info-section.component.scss'],
})
export class InfoSectionComponent implements OnInit, OnChanges {
	@Input() jobPost: any;
	recruiterStr = '';
	hiringMgrStr = '';
	budget = 'SAR 1,200';

	constructor() {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.jobPost) {
			this.formatRecruiterStr();
			this.formatHiringMgrStr();
		}
	}

	ngOnInit(): void {}

	formatRecruiterStr(): void {
		const arr = [];
		for (const rec of this.jobPost.basic_details.recruiters) {
			const recSt = `${rec.first_name} ${rec.middle_name} ${rec.last_name}`;
			arr.push(recSt);
		}
		this.recruiterStr = arr.join(', ');
	}

	formatHiringMgrStr(): void {
		const arr = [];
		for (const mgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of mgr.admins) {
				const adminSt = `${admin.first_name} ${admin.middle_name} ${admin.last_name}`;
				arr.push(adminSt);
			}
		}
		this.hiringMgrStr = arr.join(', ');
	}
}
