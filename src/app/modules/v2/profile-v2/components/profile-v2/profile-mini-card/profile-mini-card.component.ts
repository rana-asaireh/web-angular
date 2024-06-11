import { Component, Input, OnInit } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { JobSeeker } from '@shared/models/applicant';
import { PermissionsService } from 'src/app/modules/admin/talent-acquisition/services/permissions.service';

@Component({
	selector: 'hyr-profile-mini-card',
	templateUrl: './profile-mini-card.component.html',
	styleUrls: ['./profile-mini-card.component.scss'],
})
export class ProfileMiniCardComponent implements OnInit {
	@Input() applicantData!: JobSeeker;
	@Input() isShowViewProfile = true;
	applicantAvatar?: SafeUrl;
	canViewProfile = false;

	constructor(private router: Router, private permissionService: PermissionsService) {}

	ngOnInit(): void {
		this.canViewProfile = this.isShowViewProfile && this.permissionService.canAccessCandidateProfile();
	}

	viewProfile(userId: string): void {
		this.router.navigateByUrl(`/admin/talent-acquisition/candidate-search/profile/${userId}`);
	}
}
