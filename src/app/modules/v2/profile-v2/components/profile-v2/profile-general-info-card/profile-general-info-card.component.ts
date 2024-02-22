import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { JobSeeker } from '@shared/models/applicant';
import { isNotNullable } from '@shared/utilities/object';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { WorkExperience } from '@shared/models/work-experience.model';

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
	isImageLoading = true;
	currentCompany!: WorkExperience;
	constructor(private profileService: ProfileService) {}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.applicantData && isNotNullable(this.applicantData.profile_picture)) {
			this.profileService.getUserProfilePicture(this.applicantData.profile_picture).subscribe(result => {
				this.applicantAvatar = result;
			});
		}
		if (simpleChanges.applicantData) {
			this.currentCompany = this.getCurrentCompany();
		}
	}

	// Method to handle image load event
	handleImageLoad(): void {
		this.isImageLoading = false;
	}

	// Method to handle image error event
	handleImageError(): void {
		this.isProfilePicLinkBroken = true;
		this.isImageLoading = false;
	}

	getCurrentCompany(): any {
		const currentCompany = this.applicantData?.work_experiences.find((company: any) => {
			return company.curently_working;
		});

		// if there is currently working company
		if (currentCompany) {
			return currentCompany;
		}
		// if no currently working company then select first one as default
		else if (this.applicantData?.work_experiences.length) {
			return this.applicantData?.work_experiences[0];
		}

		// or return no company
		return {};
	}
}
