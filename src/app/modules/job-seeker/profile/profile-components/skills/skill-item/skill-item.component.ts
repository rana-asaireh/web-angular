import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-skill-item',
	templateUrl: './skill-item.component.html',
	styleUrls: ['./skill-item.component.scss'],
})
export class SkillItemComponent implements OnInit {
	@Input() percent = 80;

	constructor() {}

	ngOnInit(): void {}
}
