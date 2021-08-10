import { Injectable } from '@angular/core';
import * as Excel from 'exceljs';

@Injectable({
	providedIn: 'root',
})
export class JobPostImportService {
	constructor() {}

	parseRow(row: Excel.Row): any {
		return {
			job_title: row.getCell(1).text,
            job_code: row.getCell(2).text,
			visible_to_job_seeker: row.getCell(3).text,
			org_structure: row.getCell(4).text,
			org_structure_units: row.getCell(5).text,
			recruiters: row.getCell(6).text,
			approvers: row.getCell(7).text,
			hiring_managers: row.getCell(8).text,
			budgeted: row.getCell(9).text,
			number_of_vacancies: row.getCell(10).text,
			job_type: row.getCell(11).text,
			job_country: row.getCell(12).text,
			job_city: row.getCell(13).text,
			sector: row.getCell(14).text,
			functional_area: row.getCell(15).text,
			minimum_education: row.getCell(16).text,
			applicant_experience_level: row.getCell(17).text,
			benefits: row.getCell(18).text,
			salary_scale_units: row.getCell(19).text,
			start_date: row.getCell(20).text,
			expiry_date: row.getCell(21).text,
			joining_date: row.getCell(22).text,
			immediately: row.getCell(23).text,
			years_of_experience_from: row.getCell(24).text,
			years_of_experience_to: row.getCell(25).text,
			expected_monthly_salary_from: row.getCell(26).text,
			expected_monthly_salary_to: row.getCell(27).text,
			internal_hiring: row.getCell(28).text,
			job_description: row.getCell(29).text,
			job_requirements: row.getCell(30).text,
			preferable_applicant_country: row.getCell(31).text,
			preferable_driving_license: row.getCell(32).text,
			preferable_marital_status: row.getCell(33).text,
			preferable_gender: row.getCell(34).text,
			preferable_skills: row.getCell(35).text,
			preferable_languages: row.getCell(36).text,
			preferable_nationalities: row.getCell(37).text,
			preferable_visa_status: row.getCell(38).text,
			selection_criteria_applicant_country: row.getCell(39).text,
			selection_criteria_applicant_age: row.getCell(40).text,
			selection_criteria_applicant_city: row.getCell(41).text,
			selection_criteria_applicant_years_of_experience: row.getCell(42).text,
			selection_criteria_applicant_nationality: row.getCell(43).text,
			selection_criteria_applicant_experience_level: row.getCell(44).text,
			selection_criteria_applicant_gender: row.getCell(45).text,
			selection_criteria_applicant_language: row.getCell(46).text,
		};
	}
}
