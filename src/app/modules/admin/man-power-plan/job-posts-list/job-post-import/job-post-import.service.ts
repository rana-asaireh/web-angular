import { Injectable } from '@angular/core';
import * as Excel from 'exceljs';

@Injectable({
	providedIn: 'root',
})
export class JobPostImportService {
	constructor() {}

	parseRow(row: Excel.Row): any {
		const [
			,
			title,
			job_code,
			visible_to_jobseeker,
			org_structure,
			org_structure_units,
			recruiters,
			approvers,
			hiring_managers,
			budgeted,
			number_of_vacancies,
			job_type,
			job_country,
			job_city,
			sector,
			functional_area,
			minimum_education,
			applicant_experience_level,
			benefits,
			salary_scale_units,
			start_date,
			expiry_date,
			joining_date,
			immediately,
			years_of_experience_from,
			years_of_experience_to,
			expected_monthly_salary_from,
			expected_monthly_salary_to,
			internal_hiring,
			job_description,
			job_requirements,
			preferable_applicant_country,
			preferable_driving_license,
			preferable_marital_status,
			preferable_gender,
			preferable_skills,
			preferable_languages,
			preferable_nationalities,
			preferable_visa_status,
			selection_criteria_applicant_country,
			selection_criteria_applicant_age,
			selection_criteria_applicant_city,
			selection_criteria_applicant_years_of_experience,
			selection_criteria_applicant_nationality,
			selection_criteria_applicant_experience_level,
			selection_criteria_applicant_gender,
			selection_criteria_applicant_language,
		] = row.values as string[];
		return {
			basic_details: {
				title,
				org_structure,
				org_structure_units: org_structure_units?.split(',')?.map((unit: string) => unit?.trim()),
				recruiters: recruiters?.split(',')?.map((recruiter: string) => recruiter?.trim()),
				approvers: approvers?.split(',')?.reduce((arr: any[], approverObject: string) => {
					const approverItems = approverObject?.split(':');
					const object = arr.find((item: any) => item.unit_id === approverItems[0]?.trim());
					if (object) {
						object.admins.push(approverItems[1].trim());
					} else {
						arr.push({
							unit_id: approverItems[0].trim(),
							admins: [approverItems[1].trim()],
						});
					}
					return arr;
				}, []),
				hiring_managers: hiring_managers?.split(',')?.reduce((arr: any[], approverObject: string) => {
					const approverItems = approverObject?.split(':');
					const object = arr.find((item: any) => item.unit_id === approverItems[0].trim());
					if (object) {
						object.admins.push(approverItems[1].trim());
					} else {
						arr.push({
							unit_id: approverItems[0].trim(),
							admins: [approverItems[1].trim()],
						});
					}
					return arr;
				}, []),
				budgeted,
				number_of_vacancies,
			},
			extra_details: {
				job_type,
				job_country,
				job_city,
				sector,
				functional_area,
				minimum_education,
				experience_level: applicant_experience_level,
				benefits: benefits?.split(','),
				salary_scale_units: salary_scale_units?.split(','),
				start_date,
				expiry_date,
				years_of_experience_from,
				years_of_experience_to,
				expected_monthly_salary_from,
				expected_monthly_salary_to,
				internal_hiring,
				job_description,
				job_requirements,
				joining_date,
				immediately,
			},
			preferable: {
				driving_license: preferable_driving_license,
				country: preferable_applicant_country,
				marital_status: preferable_marital_status,
				skills: preferable_skills?.split(',')?.map((skill: string) => skill.trim()),
				languages: preferable_languages?.split(',')?.map((language: string) => language.trim()),
				visa_status: preferable_visa_status,
				gender: preferable_gender?.trim(),
				nationalities: preferable_nationalities?.split(',')?.map((country: string) => country?.trim()),
			},
			selection_criteria: {
				applicant_location: selection_criteria_applicant_country,
				applicant_city: selection_criteria_applicant_city,
				age: selection_criteria_applicant_age,
				years_of_experience: selection_criteria_applicant_years_of_experience,
				applicant_nationality: selection_criteria_applicant_nationality,
				experience_level: selection_criteria_applicant_experience_level,
				gender: selection_criteria_applicant_gender,
				language: selection_criteria_applicant_language,
			},
			job_code,
			visible_to_jobseeker,
		};
	}
}
