import { Component } from '@angular/core';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';

@Component({
	selector: 'hyr-job-seekers-registration-sources-by-gender',
	templateUrl: './job-seekers-registration-sources-by-gender.component.html',
	styleUrls: ['./job-seekers-registration-sources-by-gender.component.scss'],
})
export class JobSeekersRegistrationSourcesByGenderComponent {
	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}
	totalGenderCounts = this.candidateAnalyticsService.getRegistrationSourcesByGenderTotal();
	//TODO:: Add type.
	data: any = this.candidateAnalyticsService.getRegistrationSourcesByGender();
	genderProperties = {
		male: { icon: 'ri-men-fill', color: 'text-purple', background: 'bg-purple-100' },
		female: { icon: 'ri-women-fill', color: 'text-danger', background: 'bg-danger-100' },
		not_specified: { icon: 'ri-circle-line opacity-30 text-purple', color: '', background: 'bg-purple-30' },
	};
	datamz: {
		doc_count: number;
		active_jobs_ageing: {
			buckets: {
				key: string;
				from: number;
				to: number;
				doc_count: number;
			}[];
		};
	} = {
		doc_count: 100,
		active_jobs_ageing: {
			buckets: [
				{
					key: 'male',
					from: 0,
					to: 10,
					doc_count: 20,
				},
				{
					key: 'female',
					from: 0,
					to: 10,
					doc_count: 20,
				},
				{
					key: 'others',
					from: 0,
					to: 10,
					doc_count: 60,
				},
			],
		},
	};
}
