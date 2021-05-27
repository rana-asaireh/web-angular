import { Component, Input, OnInit } from '@angular/core';
import { AgencySharedJob } from '@shared/models/agency-shared-jobs.model';

@Component({
	selector: 'hyr-shared-job-item',
	templateUrl: './shared-job-item.component.html',
	styleUrls: ['./shared-job-item.component.scss'],
})
export class SharedJobItemComponent implements OnInit {
	@Input() sharedJob!: AgencySharedJob;

	constructor() {}

	ngOnInit(): void {}
}
