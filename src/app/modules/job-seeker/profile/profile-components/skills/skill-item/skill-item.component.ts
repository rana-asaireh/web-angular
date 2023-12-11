import { ProfileSkill } from '@shared/models/profile.model';
import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-skill-item',
	templateUrl: './skill-item.component.html',
	styleUrls: ['./skill-item.component.scss'],
})
export class SkillItemComponent implements OnInit {
	@Input() field: ProfileSkill | undefined;
	percent = 80;
	total = [100, 100, 100];
	rate = 'expert';
	@Input() height = '6px';
	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		if (this.currentUserService.getCurrentLanguage() === LANGUAGE.AR && this.field?.skill?.translations?.AR) {
			this.translateSkills();
		}
		switch (this.field?.level) {
			case 'beginner':
				this.total.fill(0);
				this.total[0] = 100;
				break;
			case 'intermediate':
				this.total = [100, 100, 0];
				break;
			case 'expert':
				this.total.fill(100);
				break;
		}
	}

	translateSkills(): void {
		if (this.field?.skill) {
			this.field.skill.job_seeker = this.field.skill.translations?.AR?.job_seeker;
			this.field.skill.job_post = this.field.skill.translations?.AR?.job_post;
		}
	}
}
