import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-recruiter-gradient-bar',
	templateUrl: './recruiter-gradient-bar.component.html',
	styleUrls: ['./recruiter-gradient-bar.component.scss'],
})
export class RecruiterGradientBarComponent implements OnInit {
	@Input() data = {
		doc_count: 131,
		active_jobs_ageing: {
			buckets: [
				{
					key: 'Applied',

					doc_count: 120,
				},
				{
					key: 'Reviewed',

					doc_count: 100,
				},
				{
					key: 'Successful',

					doc_count: 60,
				},
				{
					key: 'Unsuccessful',
					doc_count: 10,
				},
			],
		},
	};
	constructor() {}

	ngOnInit(): void {}
}
