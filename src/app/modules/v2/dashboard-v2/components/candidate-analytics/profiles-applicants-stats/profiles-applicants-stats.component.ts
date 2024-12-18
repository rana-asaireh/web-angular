import { Component } from '@angular/core';

@Component({
	selector: 'hyr-profiles-applicants-stats',
	templateUrl: './profiles-applicants-stats.component.html',
	styleUrls: ['./profiles-applicants-stats.component.scss'],
})
export class ProfilesApplicantsStatsComponent {
	//TODO: this is dummy data, should be removed after integration
	jobDetails = [
		{
			description: 'dashboard.total_no_of_profiles',
			total: 1,
			icon: 'ri-user-2-fill text-secondary',
		},
		{
			description: 'dashboard.no_of_completed_profiles',
			total: 2,
			icon: 'ri-user-follow-fill text-success',
		},
		{
			description: 'dashboard.no_of_incomplete_profiles',
			total: 2,
			icon: 'ri-user-unfollow-fill text-danger',
		},
		{
			description: 'dashboard.no_of_inactive_profiles',
			total: 3,
			icon: 'ri-user-forbid-fill text-secondary',
		},
		{
			description: 'dashboard.total_no_of_applications',
			total: 4,
			icon: 'ri-briefcase-line text-secondary',
		},
		//TODO: replace with internal database settings
		...(true
			? [
					{
						description: 'dashboard.no_of_internal_databas_profiles',
						total: 6,
						icon: 'ri-user-received-fill text-secondary',
					},
			  ]
			: []),
	];
}
