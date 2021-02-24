import { Component, Input, OnChanges } from '@angular/core';
import { Profile, ProfileSkill } from 'src/app/shared/models/profile.model';

@Component({
	selector: 'hyr-skills',
	templateUrl: './skills.component.html',
	styleUrls: ['./skills.component.scss'],
})
export class SkillsComponent implements OnChanges {
	@Input() fields: Profile | undefined;
	skills: ProfileSkill[] | undefined;
	constructor() {}
	ngOnChanges(): void {
		this.skills = this.fields?.skills;
	}
}
