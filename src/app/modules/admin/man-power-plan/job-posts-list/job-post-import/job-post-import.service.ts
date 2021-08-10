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
			visible_to_job_seeker: row.getCell(2).text,
			org_structure: row.getCell(3).text,
			org_structure_units: row.getCell(4).text,
			recruiters: row.getCell(5).text,
			approvers: row.getCell(6).text,
			hiring_managers: row.getCell(7).text,
			budgeted: row.getCell(8).text,
			number_of_vacancies: row.getCell(9).text,
			job_type: row.getCell(10).text,
			job_country: row.getCell(11).text,
			job_city: row.getCell(12).text,
			sector: row.getCell(13).text,
			functional_area: row.getCell(14).text,
			minimum_education: row.getCell(15).text,
			applicant_experience_level: row.getCell(16).text,
			benefits: row.getCell(17).text,
			salary_scale_units: row.getCell(18).text,
			start_date: row.getCell(19).text,
			expiry_date: row.getCell(20).text,
			joining_date: row.getCell(21).text,
			immediately: row.getCell(22).text,
			years_of_experience_from: row.getCell(23).text,
			years_of_experience_to: row.getCell(24).text,
			expected_salary_from: row.getCell(25).text,
			expected_salary_to: row.getCell(26).text,
			internal_hiring: row.getCell(27).text,
			job_description: row.getCell(28).text,
			job_requirements: row.getCell(29).text,
			preferable_applicant_country: row.getCell(30).text,
			preferable_driving_license: row.getCell(31).text,
			preferable_martial_status: row.getCell(32).text,
			preferable_skills: row.getCell(33).text,
			preferable_languages: row.getCell(34).text,
			preferable_nationalities: row.getCell(35).text,
			preferable_visa_status: row.getCell(36).text,
			selection_criteria_applicant_country: row.getCell(37).text,
			selection_criteria_applicant_age: row.getCell(38).text,
			selection_criteria_applicant_city: row.getCell(39).text,
			selection_criteria_applicant_years_of_experience: row.getCell(40).text,
			selection_criteria_applicant_nationality: row.getCell(41).text,
			selection_criteria_applicant_experience_level: row.getCell(42).text,
			selection_criteria_applicant_gender: row.getCell(43).text,
			selection_criteria_applicant_language: row.getCell(44).text,
		};
	}
}
