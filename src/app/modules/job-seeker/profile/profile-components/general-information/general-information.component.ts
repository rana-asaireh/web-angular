import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { ProfileService } from './../../services/profile.service';
import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
	selector: 'hyr-general-information',
	templateUrl: './general-information.component.html',
	styleUrls: ['./general-information.component.scss'],
})
export class GeneralInformationComponent extends ProfileBaseComponent implements OnInit {
	schema = {
		first_name: false,
		last_name: false,
		job_by_title: false,
		job_seeker_sequential_id: false,
		current_city_of_residence: false,
		current_country_of_residence: false,
		email: false,
		mobile_number: false,
	};

	profileImage: any;

	constructor(private profileService: ProfileService, private sanitizer: DomSanitizer) {
		super();
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.getProfileImage();
	}

	getProfileImage(): void {
		if (this.fields?.profile_picture) {
			this.profileService.getFile(this.fields?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
