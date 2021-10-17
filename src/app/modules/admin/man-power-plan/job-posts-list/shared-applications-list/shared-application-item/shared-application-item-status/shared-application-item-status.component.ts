import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-shared-application-item-status',
	templateUrl: './shared-application-item-status.component.html',
	styleUrls: ['./shared-application-item-status.component.scss'],
})
export class SharedApplicationItemStatusComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() sharedItem: any;
	hiringManagerName = '';
	documentObj = document;

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {
		this.hiringManagerName = this.getHiringManagerName(this.sharedItem.by);
	}

	getHiringManagerName(hiringMgrId: string): string {
		const fullNamePipe = new FullNamePipe();
		return fullNamePipe.transform(this.application.by?.find(admin => admin._id === hiringMgrId));
	}
}
