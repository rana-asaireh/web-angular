import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-skills',
	templateUrl: './skills.component.html',
	styleUrls: ['./skills.component.scss'],
})
export class SkillsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.skills;

	constructor() {}

	ngOnInit(): void {}
}
