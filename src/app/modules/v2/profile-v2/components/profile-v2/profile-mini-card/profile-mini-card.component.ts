import { Component, Input } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { JobSeeker } from '@shared/models/applicant';

@Component({
	selector: 'hyr-profile-mini-card',
	templateUrl: './profile-mini-card.component.html',
	styleUrls: ['./profile-mini-card.component.scss'],
})
export class ProfileMiniCardComponent {
	@Input() applicantData!: JobSeeker;
	applicantAvatar?: SafeUrl;

	constructor(private router: Router) {}

	viewProfile(userId: string): void {
		this.router.navigateByUrl(`/admin/talent-acquisition/candidate-search/profile/${userId}`);
	}
}
