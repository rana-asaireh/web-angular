import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPostGETModel } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-job-post-small-card',
	templateUrl: './job-post-small-card.component.html',
	styleUrls: ['./job-post-small-card.component.scss'],
})
export class JobPostSmallCardComponent implements OnInit {
	@Input() jobPost!: JobPostGETModel;

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {}
}
