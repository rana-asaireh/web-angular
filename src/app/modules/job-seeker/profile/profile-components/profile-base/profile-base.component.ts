import { Component, Input, OnInit } from '@angular/core';
import { Profile } from 'src/app/shared/models/profile.model';
import { checkSectionIfExisted } from 'src/app/shared/utilities/profile-section';

@Component({
	selector: 'hyr-profile-base',
	templateUrl: './profile-base.component.html',
	styleUrls: ['./profile-base.component.scss'],
})
export class ProfileBaseComponent implements OnInit {
	@Input() fields: Profile | undefined;
	schema = {};
	sectionExisted = false;

	constructor() {}

	ngOnInit(): void {
		this.sectionExisted = checkSectionIfExisted(this.schema, this.fields);
	}
}
