import { Injectable } from '@angular/core';
import * as Excel from 'exceljs';

@Injectable({
	providedIn: 'root',
})
export class JobPostImportService {
	constructor() {}

	parseRow(row: Excel.Row, header?: Excel.Row): any {
		let values: string[] = (row?.values as string[]) || [];
		values = values.map(value => this.getCellValue(value));
		const headers: string[] = (header?.values as string[]) || [];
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
			// if you want to add new field, must be added before firstExtraFieldValue
			...extraValues
		] = values;

		const jobExtraFields: { label: string; answer: string[] }[] = [];
		if (extraValues.length) {
			const extraLabels = headers.slice(-1 * extraValues.length);
			extraLabels.forEach((label, index) => {
				// remove optional word if exists
				jobExtraFields.push({
					label: label?.split('/')?.[0]?.trim() || '',
					answer: extraValues[index]?.toString()?.split(',') || [],
				});
			});
		}

		return {
			basic_details: {
				title,
				org_structure: orgStructure,
				org_structure_units: orgStructureUnits?.split(',')?.map((unit: string) => unit?.trim()),
				recruiters: recruiters?.split(',')?.map((recruiter: string) => recruiter?.trim()),
				approvers: this.parseManagerData(approvers),
				hiring_managers: this.parseManagerData(hiringManagers),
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

	parseManagerData(managers: string): any[] {
		return managers?.split(',')?.reduce((arr: any[], managerObject: string) => {
			const managerItems = managerObject?.split(':');
			if (managerItems.length === 2) {
				const object = arr.find((item: any) => item.unit_id === managerItems[0]?.trim());
				if (object) {
					object.admins.push(managerItems[1]?.trim());
				} else {
					arr.push({
						unit_id: managerItems[0]?.trim(),
						admins: [managerItems[1]?.trim()],
					});
				}
			}
			return arr;
		}, []);
	}

	getCellValue(data: any): string {
		if (data?.richText) {
			data = data.richText.map((obj: any) => obj?.text?.trim()).join('');
		} else if (data?.formula) {
			data = data.formula === 'TRUE()' ? true : false;
		}
		return data;
	}
}
