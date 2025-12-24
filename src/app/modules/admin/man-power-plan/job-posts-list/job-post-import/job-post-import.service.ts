import { Injectable } from '@angular/core';
import { ExcelOrgStructureAdminsUnit } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { generateTranslationsFromImports } from '@shared/utilities/generate-translations-from-imports';
import { isNotNullable } from '@shared/utilities/object';
import * as Excel from 'exceljs';

@Injectable({
	providedIn: 'root',
})
export class JobPostImportService {
	parseRow(row: Excel.Row, header: Excel.Row, websiteSettings: WebsiteSettings): any {
		const values: string[] = [];
		row.eachCell({ includeEmpty: true }, (cell: Excel.Cell) => {
			if (cell.value === 'TRUE' || cell.value === 'FALSE') {
				cell.value = cell.value === 'TRUE';
			}
			if (typeof cell.value === 'object') {
				let value: any = cell.value;
				value = value?.richText?.map((item: any) => item.text)?.join(',') || value?.toString();
				values.push(value || '');
			} else {
				values.push(cell?.value?.toString() || '');
			}
		});
		let headers: string[] = [];
		if (Array.isArray(header.values)) {
			headers = header.values?.map((value: Excel.CellRichTextValue | Excel.CellValue) =>
				(value as Excel.CellRichTextValue)?.richText
					? (value as Excel.CellRichTextValue)?.richText?.map((item: Excel.RichText) => item.text).join('')
					: value?.toString() || '',
			);
		}
		const orgStructureColIndex = headers.findIndex(col => ['Org Structure', 'الهيكل التنظيمي'].includes(col));
		const recruiterColIndex = headers.findIndex(col => ['Recruiters', 'مسؤول التوظيف'].includes(col));
		const orgStructColsCount = recruiterColIndex - orgStructureColIndex - 1;

		// remove units hearders, + 1 for first heard for counts
		headers.splice(orgStructureColIndex + 1, orgStructColsCount > 0 ? orgStructColsCount : 0);
		// get units values
		const orgUnitsData = values.splice(orgStructureColIndex, orgStructColsCount > 0 ? orgStructColsCount : 0);
		const benefitColIndex = headers.findIndex(col => ['Benefits', 'الفوائد'].includes(col));
		// salary scale Structure
		const startDateColIndex = headers.findIndex(col => ['Start date', 'تاريخ بدء الوظيفة '].includes(col));
		const salaryScaleColCount = startDateColIndex - benefitColIndex - 1;
		headers.splice(benefitColIndex + 1, salaryScaleColCount > 0 ? salaryScaleColCount : 0);
		const salaryScale = values
			.splice(benefitColIndex, salaryScaleColCount > 0 ? salaryScaleColCount : 0)
			.filter(item => item);
		const [
			title,
			jobCode,
			visibleToJobseeker,
			orgStructure,
			// here will show orgUnits...
			recruiters,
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
			targetedDateInternalHiring,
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
		const translations = generateTranslationsFromImports({ headers, values, isJobPost: true });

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

		const {
			orgStructureUnits,
			approversOrgStructureUnits,
			hiringManagersOrgStructureUnits,
			businessPartnersOrgStructureUnits,
		} = this.fillUnitsData(orgUnitsData);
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
				org_structure_units: orgStructureUnits,
				recruiters: recruiters
					? recruiters
							?.split(',')
							?.map((recruiter: string) => recruiter?.trim())
							?.filter(item => item)
					: undefined,
				approvers: approversOrgStructureUnits.length ? approversOrgStructureUnits : undefined,
				hiring_managers: hiringManagersOrgStructureUnits.length ? hiringManagersOrgStructureUnits : undefined,
				budgeted,
				number_of_vacancies: numberOfVacancies,
				...(businessPartnersOrgStructureUnits?.length
					? { business_partners: businessPartnersOrgStructureUnits }
					: {}),
			},

			extra_details: {
				job_type: jobType,
				job_country: jobCountry,
				job_city: jobCity
					?.split(',')
					?.map((city: string) => city.split(':')[1]?.trim())
					?.filter(item => item),
				...(sector && { sector }),
				...(functionalArea && { functional_area: functionalArea }),
				minimum_education: minimumEducation,
				...(applicantExperienceLevel && { experience_level: applicantExperienceLevel }),
				...(benefits && {
					benefits: benefits
						?.split(',')
						?.map(item => item.trim())
						?.filter(item => item),
				}),
				...(salaryScale && { salary_scale_levels: salaryScale }),
				...(startDate && { start_date: new Date(startDate).toISOString() }),
				...(expiryDate && { expiry_date: new Date(expiryDate).toISOString() }),
				...(yearsOfExperienceFrom && { years_of_experience_from: yearsOfExperienceFrom }),
				...(yearsOfExperienceTo && { years_of_experience_to: yearsOfExperienceTo }),
				...(expectedMonthlySalaryFrom && { expected_monthly_salary_from: expectedMonthlySalaryFrom }),
				...(expectedMonthlySalaryTo && { expected_monthly_salary_to: expectedMonthlySalaryTo }),
				...(salaryCurrency && { salary_currency: salaryCurrency }),
				internal_hiring: internalHiring,
				...(isNotNullable(targetedDateInternalHiring) && {
					targeted_date_internal_hiring: new Date(targetedDateInternalHiring).toISOString(),
				}),
				job_description: jobDescription,
				job_requirements: jobRequirements,
				...(joiningDate && { joining_date: new Date(joiningDate).toISOString() }),
				immediately: immediately || false,
			},
			preferable: {
				driving_license: preferableDrivingLicense || false,
				...(preferableApplicantCountry && { country: preferableApplicantCountry }),
				...(preferableMaritalStatus && { marital_status: preferableMaritalStatus }),
				...(preferableSkills && {
					skills: preferableSkills
						.split(',')
						.map((skill: string) => skill.trim())
						.filter(item => item),
				}),
				...(preferableLanguages && {
					languages: preferableLanguages
						.split(',')
						.map((language: string) => language.trim())
						.filter(item => item),
				}),
				...(preferableVisaStatus && { visa_status: preferableVisaStatus }),
				...(preferableGender && { gender: preferableGender?.trim() }),
				...(preferableNationalities && {
					nationalities:
						preferableNationalities
							?.split(',')
							?.map((country: string) => country?.trim())
							?.filter(item => item) || [],
				}),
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
				functional_area: selectionCriteriaFunctionalArea || false,
			},
			job_code: jobCode,
			visible_to_jobseeker: visibleToJobseeker,
			stage_template: stageTemplate,
			...(jobExtraFields.length && { job_extra_fields: jobExtraFields }),
			translations,
		};
	}

	getUnitsAdmin(unit: string, admins: string): ExcelOrgStructureAdminsUnit {
		return {
			unit_id: unit,
			admins: admins
				?.split(',')
				?.map(item => item.trim())
				.filter(item => item),
		};
	}

	fillUnitsData(
		data: string[],
	): {
		orgStructureUnits: string[];
		approversOrgStructureUnits: ExcelOrgStructureAdminsUnit[];
		hiringManagersOrgStructureUnits: ExcelOrgStructureAdminsUnit[];
		businessPartnersOrgStructureUnits: ExcelOrgStructureAdminsUnit[];
	} {
		const orgStructureUnits: string[] = [];
		const approversOrgStructureUnits: ExcelOrgStructureAdminsUnit[] = [];
		const hiringManagersOrgStructureUnits: ExcelOrgStructureAdminsUnit[] = [];
		const businessPartnersOrgStructureUnits: ExcelOrgStructureAdminsUnit[] = [];

		/* this is a function to filter orgStructureUnits data into arrays ,'
                index of i is OrgStructureUnit
                index of i+1 is the Approvers for i OrgStructureUnit
                index of i+2 is the HiringManagers for i OrgStructureUnit */
		for (let i = 0; i <= data.length - 3; i += 3) {
			if (data[i]) {
				orgStructureUnits.push(data[i]);
				if (data[i + 1]) {
					approversOrgStructureUnits.push(this.getUnitsAdmin(data[i], data[i + 1]));
				}
				if (data[i + 2]) {
					hiringManagersOrgStructureUnits.push(this.getUnitsAdmin(data[i], data[i + 2]));
				}
				if (data[i + 3]) {
					businessPartnersOrgStructureUnits.push(this.getUnitsAdmin(data[i], data[i + 3]));
				}
			}
		}
		return {
			orgStructureUnits,
			approversOrgStructureUnits,
			hiringManagersOrgStructureUnits,
			businessPartnersOrgStructureUnits,
		};
	}
}
