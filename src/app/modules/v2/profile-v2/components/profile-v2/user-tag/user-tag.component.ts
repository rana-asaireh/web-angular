import { Component, Input, OnInit } from '@angular/core';
import { JobSeeker } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-user-tag',
	templateUrl: './user-tag.component.html',
	styleUrls: ['./user-tag.component.scss'],
})
export class UserTagComponent implements OnInit {
	@Input() profile?: JobSeeker | Profile;
	constructor() {}

	ngOnInit(): void {}
}
