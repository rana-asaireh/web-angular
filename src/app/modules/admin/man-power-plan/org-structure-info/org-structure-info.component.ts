import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-org-structure-info',
	templateUrl: './org-structure-info.component.html',
	styleUrls: ['./org-structure-info.component.scss'],
})
export class OrgStructureInfoComponent implements OnInit {
	@Input() jobPost!: JobPost;
	@Input() lang = '';
	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {}
}
