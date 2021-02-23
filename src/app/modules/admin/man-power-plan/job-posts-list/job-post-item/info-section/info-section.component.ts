import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-info-section',
	templateUrl: './info-section.component.html',
	styleUrls: ['./info-section.component.scss'],
})
export class InfoSectionComponent implements OnInit, OnChanges {
	@Input() jobPost: any;
	recruiterStr = '';
	hiringMgrStr = '';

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
		const fullNamePipe = new FullNamePipe();
		for (const rec of this.jobPost.basic_details.recruiters) {
			const recSt = fullNamePipe.transform(rec);
			arr.push(recSt);
		}
		this.recruiterStr = arr.join(', ');
	}

	formatHiringMgrStr(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const mgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of mgr.admins) {
				const adminSt = fullNamePipe.transform(admin);
				arr.push(adminSt);
			}
		}
		this.hiringMgrStr = arr.join(', ');
	}
}
