import { Component } from '@angular/core';

@Component({
	selector: 'hyr-jobseekers-current-salary-analysis-table',
	templateUrl: './jobseekers-current-salary-analysis-table.component.html',
	styleUrls: ['./jobseekers-current-salary-analysis-table.component.scss'],
})
export class JobseekersCurrentSalaryAnalysisTableComponent {
	headers = [
		'job_title',
		'min_salary',
		'max_salary',
		'avg_salary',
		'avg_expected_salary',
		'experience_level',
		'count',
		'from_median',
	];
	//TODO: this is dummy data, should be removed after integration
	data: {
		job_title: string;
		min_salary: string;
		max_salary: string;
		avg_salary: string;
		avg_expected_salary: string;
		experience_level: string;
		count: string;
		from_median: string;
	}[] = [
		{
			job_title: 'Software Engineer',
			min_salary: '50000',
			max_salary: '120000',
			avg_salary: '85000',
			avg_expected_salary: '87000',
			experience_level: 'Mid-level',
			count: '200',
			from_median: '5000',
		},
		{
			job_title: 'Frontend Developer',
			min_salary: '45000',
			max_salary: '100000',
			avg_salary: '75000',
			avg_expected_salary: '77000',
			experience_level: 'Junior',
			count: '150',
			from_median: '2000',
		},
		{
			job_title: 'Backend Developer',
			min_salary: '60000',
			max_salary: '130000',
			avg_salary: '90000',
			avg_expected_salary: '92000',
			experience_level: 'Senior',
			count: '180',
			from_median: '7000',
		},
		{
			job_title: 'Data Scientist',
			min_salary: '70000',
			max_salary: '150000',
			avg_salary: '110000',
			avg_expected_salary: '115000',
			experience_level: 'Mid-level',
			count: '120',
			from_median: '5000',
		},
		{
			job_title: 'DevOps Engineer',
			min_salary: '55000',
			max_salary: '125000',
			avg_salary: '85000',
			avg_expected_salary: '86000',
			experience_level: 'Senior',
			count: '100',
			from_median: '1000',
		},
	];
}
