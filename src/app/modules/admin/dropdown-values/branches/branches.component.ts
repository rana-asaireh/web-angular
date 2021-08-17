import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-branches',
	templateUrl: './branches.component.html',
	styleUrls: ['./branches.component.scss'],
})
export class BranchesComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.branches;

	constructor() {}

	ngOnInit(): void {}
}
