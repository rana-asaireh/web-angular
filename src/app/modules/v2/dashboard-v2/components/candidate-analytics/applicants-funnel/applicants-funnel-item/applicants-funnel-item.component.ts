import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-applicants-funnel-item',
	templateUrl: './applicants-funnel-item.component.html',
	styleUrls: ['./applicants-funnel-item.component.scss'],
})
export class ApplicantsFunnelItemComponent {
	//TODO: add type
	@Input() jobPost: any;
	isCollapsed = true;
	totalViews = {
		count: 2,
		description: 'dashboard.total_views',
		rounded: true,
		background: 'bg-primary-5',
		padding: 'p-2',
	};
	totalApplications = {
		count: 2,
		description: 'dashboard.total_applications',
		rounded: true,
		background: 'bg-primary-5',
		padding: 'p-2',
	};
	//TODO: this is dummy data, should be removed after integration
	data = {
		buckets: [
			{
				key: '635e73a1af82df002509151a',
				doc_count: 512,
				value: {
					doc_count_error_upper_bound: 0,
					sum_other_doc_count: 0,
					buckets: [
						{
							key: 'Jordan',
							doc_count: 512,
						},
					],
				},
			},
			{
				key: '635e73a1af82df00250914ca',
				doc_count: 277,
				value: {
					doc_count_error_upper_bound: 0,
					sum_other_doc_count: 0,
					buckets: [
						{
							key: 'Algeria',
							doc_count: 246,
						},
						{
							key: 'Algeriaa',
							doc_count: 31,
						},
					],
				},
			},
			{
				key: '635e73a1af82df00250914c8',
				doc_count: 187,
				value: {
					doc_count_error_upper_bound: 0,
					sum_other_doc_count: 0,
					buckets: [
						{
							key: 'Afghanistan',
							doc_count: 187,
						},
					],
				},
			},
		],
	};
}
