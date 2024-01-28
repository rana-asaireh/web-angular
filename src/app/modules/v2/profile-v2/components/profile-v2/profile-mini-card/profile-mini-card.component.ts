import { Component, Input } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { JobSeeker } from '@shared/models/applicant';
import { PermissionsService } from 'src/app/modules/admin/talent-acquisition/services/permissions.service';

@Component({
	selector: 'hyr-profile-mini-card',
	templateUrl: './profile-mini-card.component.html',
	styleUrls: ['./profile-mini-card.component.scss'],
})
export class ProfileMiniCardComponent {
	@Input() applicantData!: JobSeeker;
	applicantAvatar?: SafeUrl;
	canViewProfile = false;

	constructor(private router: Router, private permissionService: PermissionsService) {
		this.canViewProfile = this.permissionService.canAccessCandidateProfile();
	}

	viewProfile(userId: string): void {
		this.router.navigateByUrl(`/admin/talent-acquisition/candidate-search/profile/${userId}`);
	}
}
