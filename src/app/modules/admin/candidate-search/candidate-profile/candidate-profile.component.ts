import { Profile } from '@shared/models/profile.model';
import { Applicant } from '@shared/models/applicant';
import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { CandidateSearchService } from '../services/candidate-search.service';

@Component({
	selector: 'hyr-candidate-profile',
	templateUrl: './candidate-profile.component.html',
	styleUrls: ['./candidate-profile.component.scss'],
})
export class CandidateProfileComponent implements OnInit {
	profile!: Profile;
	fakeApplicant!: Applicant;
	actions = [
		'rate_applicant',
		'add_to_folder',
		'show_profile',
		'show_applicant_cv',
		'add_tag',
		'profile_video',
		'show_applicant_history',
	];
	constructor(private route: ActivatedRoute, private candidateSearchService: CandidateSearchService) {}

	ngOnInit(): void {
		const id = this.route.snapshot.params.id;
		this.candidateSearchService.profile(id).subscribe(result => {
			this.profile = result;
			this.generateFakeApplicant();
		});
	}
	generateFakeApplicant(): void {
		// @ts-ignore: Unreachable code error
		this.fakeApplicant = {
			_id: this.profile?._id,
			// @ts-ignore: Unreachable code error
			createdAt: this.profile?.createdAt,
			// @ts-ignore: Unreachable code error
			updatedAt: this.profile?.updatedAt,
			__v: this.profile?.__v,
			// @ts-ignore: Unreachable code error
			jobseeker: this.profile,
			// @ts-ignore: Unreachable code error
			deleted: this.profile?.deleted,
		};
	}
}
