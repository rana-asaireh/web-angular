import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { JobSeeker } from '@shared/models/applicant';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-profile-mini-card',
	templateUrl: './profile-mini-card.component.html',
	styleUrls: ['./profile-mini-card.component.scss'],
})
export class ProfileMiniCardComponent implements OnInit {
	@Input() applicantData!: JobSeeker;
	applicantAvatar?: SafeUrl;
	constructor(private filesService: FilesService, private sanitizer: DomSanitizer, private router: Router) {}

	ngOnInit(): void {}

	getProfileImage(): void {
		if (this.applicantData?.profile_picture) {
			this.filesService.getFile(this.applicantData?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.applicantAvatar = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}

	viewProfile(userId: string): void {
		this.router.navigateByUrl(`/admin/talent-acquisition/candidate-search/profile/${userId}`);
	}
}
