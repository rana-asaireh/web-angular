import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-jobs-routings-list',
	templateUrl: './jobs-routings-list.component.html',
	styleUrls: ['./jobs-routings-list.component.scss'],
})
export class JobsRoutingsListComponent {
	routings = [
		{
			route: 'budget-vacancies',
			label: 'Budget Vacancies',
		},
		{
			route: 'jobs-requestions',
			label: 'Jobs Requestions',
		},
		{
			route: 'published-jobs',
			label: 'Published Jobs',
		},
		{
			route: 'interviews',
			label: 'Interviews',
		},
		{
			route: 'shared-profiles',
			label: 'Shared Profiles',
		},
		{
			route: 'shared-offers',
			label: 'Shared Offers',
		},
		{
			route: 'shared-applicants',
			label: 'Shared Applicants',
		},
	];

	activeId = '';

	constructor(public router: Router) {
		this.activeId = router.url.split('?')[0];
	}
}
