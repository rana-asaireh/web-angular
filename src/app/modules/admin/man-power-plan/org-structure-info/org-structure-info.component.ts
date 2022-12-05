import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPost } from '@shared/models/job-post-item.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-org-structure-info',
	templateUrl: './org-structure-info.component.html',
	styleUrls: ['./org-structure-info.component.scss'],
})
export class OrgStructureInfoComponent implements OnChanges {
	@Input() jobPost!: JobPost;
	@Input() lang = '';
	hiringMgrStr: string[] = [];
	recruiterStr: string[] = [];

	constructor(public translateService: TranslateService) {}

	ngOnChanges(change: SimpleChanges) {
		if (change.jobPost) {
			this.formatHiringMgrStr();
			this.formatRecruiterStr();
		}
	}

	formatRecruiterStr(): void {
		const fullNamePipe = new FullNamePipe();
		const arr =
			this?.jobPost?.basic_details?.recruiters?.map((rec: any) => {
				return fullNamePipe.transform(rec as any);
			}) || [];
		this.recruiterStr = arr;
	}

	formatHiringMgrStr(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const mgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of mgr.admins) {
				const adminSt = fullNamePipe.transform(admin as any);
				if (arr.indexOf(adminSt) === -1) {
					arr.push(adminSt);
				}
			}
		}
		this.hiringMgrStr = arr;
	}
}
