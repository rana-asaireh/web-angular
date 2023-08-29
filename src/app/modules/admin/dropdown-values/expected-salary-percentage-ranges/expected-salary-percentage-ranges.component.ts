import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-expected-salary-percentage-ranges',
	templateUrl: './expected-salary-percentage-ranges.component.html',
	styleUrls: ['./expected-salary-percentage-ranges.component.scss'],
})
export class ExpectedSalaryPercentageRangesComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.expected_monthly_salary_percentage_ranges;
}
