import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-agency-applications-list-item',
	templateUrl: './agency-applications-list-item.component.html',
	styleUrls: ['./agency-applications-list-item.component.scss'],
})
export class AgencyApplicationsListItemComponent implements OnInit {
	applicant: any = {
		job_application: {
			jobseeker: {
				_id: '60b4ed816ce89e052de0fd48',
				first_name: 'hala',
				last_name: 'qadi',
				current_country_of_residence: {
					_id: '607ed9bb40a20900e3c5e86f',
					job_post_enabled: true,
					job_seeker_enabled: true,
					job_seeker: 'Algeria',
					job_post: 'Algeria',
					__v: 0,
					createdAt: '2021-04-20T13:40:11.719Z',
					updatedAt: '2021-04-20T13:40:11.719Z',
				},
				current_city_of_residence: {
					_id: '607ed9bb40a20900e3c5e931',
					job_post_enabled: true,
					job_seeker_enabled: true,
					job_seeker: 'Biskra',
					job_post: 'Biskra',
					country: '607ed9bb40a20900e3c5e86f',
					__v: 0,
					createdAt: '2021-04-20T13:40:12.064Z',
					updatedAt: '2021-04-20T13:40:12.064Z',
				},
				job_seeker_sequential_id: 3,
				total_rating: 0,
				profile_picture: '9891354_image.png',
				work_experiences: [],
				completed: true,
			},
			job_post: {
				_id: '60b275700c7eda03ca34c594',
				title: 'job 2',
				recruiters: ['6086af483b9adb0224af0739'],
				recruiters_size: 1,
			},
			_id: '60b4ed826ce89e052de0fd53',
			createdAt: '2021-05-31T14:06:58.037Z',
		},
	};

	constructor() {}

	ngOnInit(): void {}
}
