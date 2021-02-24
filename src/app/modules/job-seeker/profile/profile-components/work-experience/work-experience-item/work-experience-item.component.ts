import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-work-experience-item',
	templateUrl: './work-experience-item.component.html',
	styleUrls: ['./work-experience-item.component.scss'],
})
export class WorkExperienceItemComponent implements OnInit {
	@Input() field: any;

	constructor() {}

	ngOnInit(): void {}
}
