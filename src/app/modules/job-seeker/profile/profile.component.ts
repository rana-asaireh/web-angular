import { ProfileService } from './services/profile.service';
import { Component, OnInit } from '@angular/core';
import { Profile } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-profile',
	templateUrl: './profile.component.html',
	styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
	fields: Profile | undefined;
	constructor(private profileService: ProfileService) {}

	ngOnInit(): void {
		this.loadProfileData();
	}

	updated = (): void => {
		this.loadProfileData();
	};
	loadProfileData = (): void => {
		this.profileService.profile().subscribe((data: Profile) => {
			this.fields = data;
		});
	};
}
