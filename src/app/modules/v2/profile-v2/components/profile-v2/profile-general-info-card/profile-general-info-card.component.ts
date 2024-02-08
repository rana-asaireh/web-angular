import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { JobSeeker } from '@shared/models/applicant';
import { isNotNullable } from '@shared/utilities/object';
import { ProfileService } from '@v2/profile-v2/services/profile.service';

@Component({
	selector: 'hyr-profile-general-info-card',
	templateUrl: './profile-general-info-card.component.html',
	styleUrls: ['./profile-general-info-card.component.scss'],
})
export class ProfileGeneralInfoCardComponent implements OnChanges {
	@Input() applicantData!: JobSeeker;
	@Input() currentLanguage!: string;
	@Input() showJobTitle = true;
	applicantAvatar?: SafeUrl;
	isProfilePicLinkBroken = false;
	getApplicantAvatar = false;
	isLoading = true;
	constructor(private profileService: ProfileService) {}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.applicantData && isNotNullable(this.applicantData.profile_picture)) {
			this.profileService.getUserProfilePicture(this.applicantData.profile_picture).subscribe(result => {
				this.applicantAvatar = result;
				this.getApplicantAvatar = true;
			});
		} else {
			this.isLoading = false;
			this.getApplicantAvatar = true;
		}
	}

	// Method to handle image load event
	handleImageLoad(): void {
		this.isLoading = false;
	}

	// Method to handle image error event
	handleImageError(): void {
		this.isProfilePicLinkBroken = true;
		this.isLoading = false;
	}
}
