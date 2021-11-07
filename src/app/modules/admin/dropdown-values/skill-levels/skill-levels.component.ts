import { Component, OnInit } from '@angular/core';
import { DROPDOWN_VALUES } from '@shared/constants';

@Component({
	selector: 'hyr-skill-levels',
	templateUrl: './skill-levels.component.html',
	styleUrls: ['./skill-levels.component.scss'],
})
export class SkillLevelsComponent implements OnInit {
	dropdownValues = DROPDOWN_VALUES;

	constructor() {}

	ngOnInit(): void {}
}
