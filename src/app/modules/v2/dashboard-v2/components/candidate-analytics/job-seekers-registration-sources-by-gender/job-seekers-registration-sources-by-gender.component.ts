import { Component } from '@angular/core';

@Component({
	selector: 'hyr-job-seekers-registration-sources-by-gender',
	templateUrl: './job-seekers-registration-sources-by-gender.component.html',
	styleUrls: ['./job-seekers-registration-sources-by-gender.component.scss'],
})
export class JobSeekersRegistrationSourcesByGenderComponent {
	//TODO: this is dummy data, should be removed after integration
	totalGenderCounts = 15;
	//TODO: this is dummy data, should be removed after integration
	data: any = {
		male: {
			translations: {
				AR: {
					job_post: 'ذكر 1',
					job_seeker: 'ذكر',
				},
				EN: {
					job_post: 'Male 1',
					job_seeker: 'Male',
				},
			},
			doc_count: 5,
		},
		female: {
			translations: {
				AR: {
					job_post: 'انثى',
					job_seeker: 'انثىaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
				},
				EN: {
					job_post: 'Female',
					job_seeker: 'Femalessssssssssssssssssssssssssssssss',
				},
			},
			doc_count: 5,
		},
		not_specified: {
			translations: {
				AR: 'غير محدد',
				EN: 'Not Specified',
			},
			doc_count: 5,
		},
	};
}
