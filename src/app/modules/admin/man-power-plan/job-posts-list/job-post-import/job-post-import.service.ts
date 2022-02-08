import { Injectable } from '@angular/core';
import * as Excel from 'exceljs';

@Injectable({
	providedIn: 'root',
})
export class JobPostImportService {
	constructor() {}

	parseRow(row: Excel.Row, header?: Excel.Row): any {
		const values: string[] = [];
		row.eachCell({ includeEmpty: true }, (cell: Excel.Cell) => {
			if (cell.value === 'TRUE' || cell.value === 'FALSE') {
				cell.value = cell.value === 'TRUE';
			}
			values.push(cell?.value?.toString() || '');
		});
		const fixedCols = 49;
		const headers: string[] = (header?.values as string[]) || [];
		// remove levels hearders
		// fixedCols + 1: to include the first column in excel #
		headers.splice(4, headers.length - (fixedCols + 1));
		const orgUnits = values.splice(4, values.length - fixedCols);
		const [
			title,
			jobCode,
			visibleToJobseeker,
			orgStructure,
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
			// if you want to add new field, must be added before firstExtraFieldValue
			...extraValues
		] = values;

		const formatedApprovers = approvers && this.getUnitsAdmin(orgUnits, approvers);
		const formatedHiring = hiringManagers && this.getUnitsAdmin(orgUnits, hiringManagers);
		const jobExtraFields: { label: string; answer: string[] }[] = [];
		if (extraValues.length) {
			const extraLabels = headers.slice(-1 * extraValues.length);
			extraLabels.forEach((label, index) => {
				// remove optional word if exists
				jobExtraFields.push({
					label: label?.split('/')?.[0]?.trim() || '',
					answer:
						extraValues[index]
							?.toString()
							?.split(',')
							.map(item => item.trim()) || [],
				});
			});
		}

		return {
			basic_details: {
				title,
				org_structure: orgStructure,
				org_structure_units: orgUnits,
				recruiters: recruiters
					? recruiters?.split(',')?.map((recruiter: string) => recruiter?.trim())
					: undefined,
				approvers: formatedApprovers || undefined,
				hiring_managers: formatedHiring || undefined,
				budgeted,
				number_of_vacancies: numberOfVacancies,
			},
			extra_details: {
				job_type: jobType,
				job_country: jobCountry,
				job_city: jobCity.split(':')[1]?.trim(),
				sector,
				functional_area: functionalArea,
				minimum_education: minimumEducation,
				experience_level: applicantExperienceLevel,
				benefits: benefits?.split(',').map(item => item.trim()),
				salary_scale_units: salaryScaleUnits?.split(',').map(item => item.trim()),
				start_date: new Date(startDate).toISOString(),
				expiry_date: new Date(expiryDate).toISOString(),
				years_of_experience_from: yearsOfExperienceFrom,
				years_of_experience_to: yearsOfExperienceTo,
				expected_monthly_salary_from: expectedMonthlySalaryFrom,
				expected_monthly_salary_to: expectedMonthlySalaryTo,
				internal_hiring: internalHiring,
				job_description: jobDescription,
				job_requirements: jobRequirements,
				joining_date: new Date(joiningDate).toISOString(),
				immediately,
			},
			preferable: {
				driving_license: preferableDrivingLicense,
				country: preferableApplicantCountry,
				marital_status: preferableMaritalStatus,
				skills: preferableSkills?.split(',')?.map((skill: string) => skill?.trim()),
				languages: preferableLanguages?.split(',')?.map((language: string) => language?.trim()),
				visa_status: preferableVisaStatus,
				gender: preferableGender?.trim(),
				nationalities: preferableNationalities?.split(',')?.map((country: string) => country?.trim()),
			},
			selection_criteria: {
				applicant_location: selectionCriteriaApplicantCountry || false,
				applicant_city: selectionCriteriaApplicantCity || false,
				age: selectionCriteriaApplicantAge || false,
				years_of_experience: selectionCriteriaApplicantYearsOfExperience || false,
				applicant_nationality: selectionCriteriaApplicantNationality || false,
				experience_level: selectionCriteriaApplicantExperienceLevel || false,
				gender: selectionCriteriaApplicantGender || false,
				language: selectionCriteriaApplicantLanguage || false,
			},
			job_code: jobCode,
			visible_to_jobseeker: visibleToJobseeker,
			...(jobExtraFields.length && { job_extra_fields: jobExtraFields }),
		};
	}

	getUnitsAdmin(units: string[], admins: string): any[] {
		return units.map(unit => {
			return { unit_id: unit, admins: admins?.split(',').map(item => item.trim()) };
		});
	}
}
