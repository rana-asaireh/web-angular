import { SkillsModalComponent } from './skills-modal/skills-modal.component';
import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-skills',
	templateUrl: './skills.component.html',
	styleUrls: ['./skills.component.scss'],
})
export class SkillsComponent extends ProfileBaseComponent {
	schema = {
		skills: { existed: false, type: 'skills' },
	};

	openModal(): void {
		super.openModal(SkillsModalComponent, 'skills');
	}
}
