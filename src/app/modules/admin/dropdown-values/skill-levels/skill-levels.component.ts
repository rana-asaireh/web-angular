import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants';
import { ApiPaths } from '@shared/models/dropdown-values.model';

@Component({
	selector: 'hyr-skill-levels',
	templateUrl: './skill-levels.component.html',
	styleUrls: ['./skill-levels.component.scss'],
})
export class SkillLevelsComponent implements OnInit {
	apiPathsObject: ApiPaths = {
		create: '',
		get: '',
		delete: '',
		list: apiPaths.admin.dropdownValues.dropdown.replace('{type}', DROPDOWN_VALUES.SKILL_LEVEL),
		update: '',
	};

	constructor() {}

	ngOnInit(): void {}
}
