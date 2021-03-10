import { ProfileSkill } from '@shared/models/profile.model';
import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-skill-item',
	templateUrl: './skill-item.component.html',
	styleUrls: ['./skill-item.component.scss'],
})
export class SkillItemComponent implements OnInit {
	// @Input() field = {value: 0, name:'', level: ''};
	@Input() field: ProfileSkill | undefined;
	percent = 80;
	total = [100, 100, 100];
	rate = 'expert';
	@Input() height = '10px';
	constructor() {}

	ngOnInit(): void {
		// this.field = {value: 50, name:'fasf'};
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
		// if (this.field && this.field.value) {
		// 	this.percent = this.field.value * 3;
		// 	this.total = this.total.map((total) =>{
		// 		if (this.percent - 100 > -1) {
		// 			total = 100
		// 			this.percent -= 100;
		// 		} else {
		// 			total = this.percent
		// 			this.percent = 0;
		// 		}
		// 		return total;
		// 	})

		// }
	}
}
