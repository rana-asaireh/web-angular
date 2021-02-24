import { Component, Input, OnInit } from '@angular/core';
import { EducationInformation } from 'src/app/shared/models/profile.model';

@Component({
	selector: 'hyr-education-item',
	templateUrl: './education-item.component.html',
	styleUrls: ['./education-item.component.scss'],
})
export class EducationItemComponent implements OnInit {
	@Input() field: EducationInformation | undefined;

	constructor() {}

	ngOnInit(): void {}
}
