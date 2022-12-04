import { Injectable } from '@angular/core';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import * as Excel from 'exceljs';

@Injectable({
	providedIn: 'root',
})
export class JobPostImportService {
	constructor() {}

	parseRow(row: Excel.Row, header: Excel.Row, websiteSettings: WebsiteSettings): any {
		const values: string[] = [];
		row.eachCell({ includeEmpty: true }, (cell: Excel.Cell) => {
			if (cell.value === 'TRUE' || cell.value === 'FALSE') {
				cell.value = cell.value === 'TRUE';
			}
			if (typeof cell.value === 'object') {
				let value: any = cell.value;
				value = value?.richText?.map((item: any) => item.text)?.join(',') || value?.toString();
				values.push(value);
			} else {
				values.push(cell?.value?.toString() || '');
			}
		});
		const headers: string[] = (header?.values as string[]) || [];
		const orgStructureColIndex = headers.findIndex(col => ['Org Structure', 'الهيكل التنظيمي'].includes(col));
		const recruiterColIndex = headers.findIndex(col => ['Recruiters', 'مسؤول التوظيف'].includes(col));
		const orgStructColsCount = recruiterColIndex - orgStructureColIndex - 1;

		// remove units hearders, + 1 for first heard for counts
		headers.splice(orgStructureColIndex + 1, orgStructColsCount > 0 ? orgStructColsCount : 0);
		// get units values
		const orgUnits = values
			.splice(orgStructureColIndex, orgStructColsCount > 0 ? orgStructColsCount : 0)
			.filter(item => item);
		const benefitColIndex = headers.findIndex(col => ['Benefits', 'الفوائد'].includes(col));
		// salary scale Structure
		const startDateColIndex = headers.findIndex(col => ['Start date', 'تاريخ بدء الوظيفة '].includes(col));
		const salaryScaleColCount = startDateColIndex - benefitColIndex - 1;
		headers.splice(benefitColIndex + 1, salaryScaleColCount > 0 ? salaryScaleColCount : 0);
		const salaryScale = values.splice(benefitColIndex, salaryScaleColCount > 0 ? salaryScaleColCount : 0);
		const [
			title,
			jobCode,
			visibleToJobseeker,
			orgStructure,
			// here will show orgUnits...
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
			// salary scale structure,
			startDate,
			expiryDate,
			joiningDate,
			immediately,
			yearsOfExperienceFrom,
			yearsOfExperienceTo,
			expectedMonthlySalaryFrom,
			expectedMonthlySalaryTo,
			salaryCurrency,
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
			selectionCriteriaSector,
			selectionCriteriaFunctionalArea,
			selectionCriteriaApplicantLanguage,
		] = values;
		const selectionCriteriaApplicantLanguageIndex = headers.findIndex(col =>
			['Selection Criteria - Applicant Language ?', 'معايير لغة المتقدم'].includes(col),
		);
		let stageTemplate!: string;
		let extraValues!: string[];
		if (websiteSettings.stage_templates_enabled) {
			stageTemplate = values[selectionCriteriaApplicantLanguageIndex];
			extraValues = values.splice(selectionCriteriaApplicantLanguageIndex + 1, values.length);
		} else {
			extraValues = values.splice(selectionCriteriaApplicantLanguageIndex, values.length);
		}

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
							.map(item => item.trim())
							.filter(item => item) || [],
				});
			});
		}
		return {
			basic_details: {
				title,
				org_structure: orgStructure,
				org_structure_units: orgUnits,
				recruiters: recruiters
					? recruiters
							?.split(',')
							?.map((recruiter: string) => recruiter?.trim())
							?.filter(item => item)
					: undefined,
				approvers: formatedApprovers || undefined,
				hiring_managers: formatedHiring || undefined,
				budgeted,
				number_of_vacancies: numberOfVacancies,
			},
			extra_details: {
				job_type: jobType,
				job_country: jobCountry,
				job_city: jobCity
					?.split(',')
					?.map((city: string) => city.split(':')[1]?.trim())
					?.filter(item => item),
				sector,
				functional_area: functionalArea,
				minimum_education: minimumEducation,
				experience_level: applicantExperienceLevel,
				benefits: benefits
					?.split(',')
					?.map(item => item.trim())
					?.filter(item => item),
				salary_scale_levels: salaryScale,
				start_date: new Date(startDate).toISOString(),
				expiry_date: new Date(expiryDate).toISOString(),
				years_of_experience_from: yearsOfExperienceFrom,
				years_of_experience_to: yearsOfExperienceTo,
				expected_monthly_salary_from: expectedMonthlySalaryFrom,
				expected_monthly_salary_to: expectedMonthlySalaryTo,
				salary_currency: salaryCurrency,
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
				skills: preferableSkills
					?.split(',')
					?.map((skill: string) => skill?.trim())
					?.filter(item => item),
				languages: preferableLanguages
					?.split(',')
					?.map((language: string) => language?.trim())
					?.filter(item => item),
				visa_status: preferableVisaStatus,
				gender: preferableGender?.trim(),
				nationalities: preferableNationalities
					?.split(',')
					?.map((country: string) => country?.trim())
					?.filter(item => item),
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
				sector: selectionCriteriaSector || false,
				functional_area: selectionCriteriaFunctionalArea,
			},
			job_code: jobCode,
			visible_to_jobseeker: visibleToJobseeker,
			stage_template: stageTemplate,
			...(jobExtraFields.length && { job_extra_fields: jobExtraFields }),
		};
	}

	getUnitsAdmin(units: string[], admins: string): any[] {
		return units.map(unit => {
			return {
				unit_id: unit,
				admins: admins
					?.split(',')
					?.map(item => item.trim())
					.filter(item => item),
			};
		});
	}
}
