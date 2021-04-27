import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { CandidateSearchService } from '../services/candidate-search.service';
import { Profile } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-candidate-profile',
	templateUrl: './candidate-profile.component.html',
	styleUrls: ['./candidate-profile.component.scss'],
})
export class CandidateProfileComponent implements OnInit {
	profile!: Profile;
	applicantObject!: any;
	actions = [
		'rate_applicant',
		'add_to_folder',
		'show_applicant_cv',
		'add_tag',
		'profile_video',
		'show_applicant_history',
	];
	constructor(private route: ActivatedRoute, private candidateSearchService: CandidateSearchService) {}

	ngOnInit(): void {
		const id = this.route.snapshot.params.id;
		if (id) {
			this.loadCandidateData(id);
		}
	}

	generateApplicantObject(profile: Profile): any {
		return {
			_id: profile?._id,
			createdAt: profile?.createdAt,
			updatedAt: profile?.updatedAt,
			__v: profile?.__v,
			jobseeker: profile,
			deleted: profile.deleted,
		};
	}

	loadCandidateData(id: string): void {
		this.candidateSearchService.profile(id).subscribe(result => {
			this.profile = result;
			this.applicantObject = this.generateApplicantObject(this.profile);
		});
	}
}
