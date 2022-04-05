import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-notice-periods',
	templateUrl: './notice-periods.component.html',
	styleUrls: ['./notice-periods.component.scss'],
})
export class NoticePeriodsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.noticePeriods;

	constructor() {}

	ngOnInit(): void {}
}
