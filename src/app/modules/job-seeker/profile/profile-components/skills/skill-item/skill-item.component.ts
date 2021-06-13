import { ProfileSkill } from '@shared/models/profile.model';
import { Component, Input, OnInit } from '@angular/core';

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
	@Input() height = '10px';
	constructor() {}

	ngOnInit(): void {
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
}
