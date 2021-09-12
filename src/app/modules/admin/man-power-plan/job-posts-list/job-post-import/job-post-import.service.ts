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
			jobCode,
			visibleToJobseeker,
			orgStructure,
			orgStructureUnits,
			recruiters,
			approvers,
			hiringManagers,
			budgeted,
			numberOfVacancies,
			jobType,
			jobCountry,
			jobCity,
			sector,
			functionalArea,
			minimumEducation,
			applicantExperienceLevel,
			benefits,
			salaryScaleUnits,
			startDate,
			expiryDate,
			joiningDate,
			immediately,
			yearsOfExperienceFrom,
			yearsOfExperienceTo,
			expectedMonthlySalaryFrom,
			expectedMonthlySalaryTo,
			internalHiring,
			jobDescription,
			jobRequirements,
			preferableApplicantCountry,
			preferableDrivingLicense,
			preferableMaritalStatus,
			preferableGender,
			preferableSkills,
			preferableLanguages,
			preferableNationalities,
			preferableVisaStatus,
			selectionCriteriaApplicantCountry,
			selectionCriteriaApplicantAge,
			selectionCriteriaApplicantCity,
			selectionCriteriaApplicantYearsOfExperience,
			selectionCriteriaApplicantNationality,
			selectionCriteriaApplicantExperienceLevel,
			selectionCriteriaApplicantGender,
			selectionCriteriaApplicantLanguage,
		] = row.values as string[];
		return {
			basic_details: {
				title,
				org_structure: orgStructure,
				org_structure_units: orgStructureUnits?.split(',')?.map((unit: string) => unit?.trim()),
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
				hiring_managers: hiringManagers?.split(',')?.reduce((arr: any[], approverObject: string) => {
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
				number_of_vacancies: numberOfVacancies,
			},
			extra_details: {
				job_type: jobType,
				job_country: jobCountry,
				job_city: jobCity,
				sector,
				functional_area: functionalArea,
				minimum_education: minimumEducation,
				experience_level: applicantExperienceLevel,
				benefits: benefits?.split(','),
				salary_scale_units: salaryScaleUnits?.split(','),
				start_date: startDate,
				expiry_date: expiryDate,
				years_of_experience_from: yearsOfExperienceFrom,
				years_of_experience_to: yearsOfExperienceTo,
				expected_monthly_salary_from: expectedMonthlySalaryFrom,
				expected_monthly_salary_to: expectedMonthlySalaryTo,
				internal_hiring: internalHiring,
				job_description: jobDescription,
				job_requirements: jobRequirements,
				joining_date: joiningDate,
				immediately,
			},
			preferable: {
				driving_license: preferableDrivingLicense,
				country: preferableApplicantCountry,
				marital_status: preferableMaritalStatus,
				skills: preferableSkills?.split(',')?.map((skill: string) => skill.trim()),
				languages: preferableLanguages?.split(',')?.map((language: string) => language.trim()),
				visa_status: preferableVisaStatus,
				gender: preferableGender?.trim(),
				nationalities: preferableNationalities?.split(',')?.map((country: string) => country?.trim()),
			},
			selection_criteria: {
				applicant_location: selectionCriteriaApplicantCountry,
				applicant_city: selectionCriteriaApplicantCity,
				age: selectionCriteriaApplicantAge,
				years_of_experience: selectionCriteriaApplicantYearsOfExperience,
				applicant_nationality: selectionCriteriaApplicantNationality,
				experience_level: selectionCriteriaApplicantExperienceLevel,
				gender: selectionCriteriaApplicantGender,
				language: selectionCriteriaApplicantLanguage,
			},
			job_code: jobCode,
			visible_to_jobseeker: visibleToJobseeker,
		};
	}
}
