import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Admin } from '@shared/models/admin.model';
import { Approver } from '@shared/models/approver.model';
import {
	FieldsTranslations,
	HiringManager,
	JobPost,
	JobPostGETModel,
	UnitApprover,
} from '@shared/models/job-post.model';
import { Level } from '@shared/models/org-structure';
import { Unit } from '@shared/models/org-structure';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { User } from '@shared/models/user.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { removeSpaces } from '@shared/utilities/string';
import { Observable } from 'rxjs';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { City } from '@shared/models/countries-and-cities.model';
import { Params } from '@angular/router';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { REQUISITION_TYPES } from '@shared/constants/jobs';
import { isNotNullable, objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { InviewsTargetedProfileGetModel, InviewsType, SelectedInviewsData } from '@shared/models/inviews.model';
import { ALL_OPTIONS_ID } from '@shared/constants/general';
import { ExtraField } from '@shared/models/extra-field.model';
import { FinalApprovers } from '@shared/models/offer-requisition.model';
import { Item } from '@shared/models/dropdown-values.model';
import { JOB_POST_CONTRACT_TYPE } from '@shared/constants/jobs';
import { AI_TECHNICAL_INTERVIEW } from '@shared/constants/inviews';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class JobPostSubmitService {
	canEditHiringManagers = false;
	canEditApprovers = false;
	canEditRecruiters = false;
	canEditJobRequestTimeFrame = false;
	isCreate = false;
	isEditOnBudgetedVacancies = false;
	websiteSettings!: WebsiteSettings;

	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private fullNamePipe: FullNamePipe,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	initPermissions(): void {
		const isSuperAdminOrIsSiteEmployer =
			this.currentUserService.isSuperAdmin() || this.currentUserService.isSiteEmployer();
		this.canEditHiringManagers =
			isSuperAdminOrIsSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CHANGE_HIRING_MANAGERS);
		this.canEditApprovers =
			isSuperAdminOrIsSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CHANGE_APPROVERS);
		this.canEditRecruiters =
			isSuperAdminOrIsSiteEmployer ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CHANGE_RECRUITERS);
		this.canEditJobRequestTimeFrame = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_REQUEST_LIMIT_UPDATE);
	}

	getJobPost(id: string): Observable<JobPostGETModel> {
		return this.http.get<JobPostGETModel>(apiPaths.admin.jobPosting.getItem.replace('{job_post_id}', id));
	}

	getLevelControlName(prefix: string, level: SalaryScaleLevel | Level): string {
		return prefix + removeSpaces(level?.name) + level?.order;
	}

	getLevelSelectedUnitHiringManagers(
		selectedUnitId: string,
		level: Level,
		jobHiringManagers?: HiringManager[],
	): string {
		if (jobHiringManagers) {
			const hiringManager = jobHiringManagers.find(manager => manager.unit_id === selectedUnitId);
			return ((hiringManager?.admins as Array<User>) || [])
				.map(manager => {
					return this.fullNamePipe.transform(manager);
				})
				.join(', ');
		} else {
			const unit = (level.units as Array<Unit>).find(u => {
				return u._id === selectedUnitId;
			});
			return ((unit?.hiring_managers as Array<Admin>) || [])
				.map(approver => {
					return this.fullNamePipe.transform(approver);
				})
				.join(', ');
		}
	}

	getLevelSelectedUnitApproves(selectedUnitId: string, level: Level, jobApprovers?: Approver[]): string {
		if (jobApprovers) {
			const approver = jobApprovers.find(approverItem => approverItem.unit_id === selectedUnitId);
			return ((approver?.admins as Array<Admin>) || [])
				.map(manager => {
					return this.fullNamePipe.transform(manager);
				})
				.join(', ');
		} else {
			const unit = (level.units as Array<Unit>).find(u => {
				return u._id === selectedUnitId;
			});
			return ((unit?.approvers?.approvers?.[0]?.admins as Array<User>) || [])
				.map(approver => {
					return this.fullNamePipe.transform(approver);
				})
				.join(', ');
		}
	}

	fromFormModelToAPIModel(
		formData: any,
		levelsApprovers: any[],
		hiringManagers: any[],
		jobExtraFields: ExtraField[],
		translations: FieldsTranslations,
		basicDetailsOnly?: boolean,
		isInviewsEnabled?: boolean,
		selectedInviewsData?: SelectedInviewsData,
		visibilityFormStatus?: { [key: string]: boolean },
	): JobPost {
		const {
			title,
			id,
			suggested,
			job_code,
			job_template,
			orgStructureLevels,
			orgStructure,
			recruiters,
			budgeted,
			numberOfVacancies,
			requisition_type,
			applicants_names,
			jobRequestStartDate,
			jobRequestEndDate,
			benefitsFormGroup,
			jobQuestionsGroups,
			convertToBePublicDate,
			jobType,
			contractPeriod,
			similar_job_titles,
			similar_majors,
			countryOfTheJob,
			cityOfTheJob,
			sector,
			functionalArea,
			minimumEducation,
			experienceLevel,
			jobStartDate,
			jobExpiryDate,
			yearsOfExperienceFrom,
			yearsOfExperienceTo,
			expectedMonthlySalaryFrom,
			expectedMonthlySalaryTo,
			salaryCurrency,
			internalHiring,
			targetedOrgStructures,
			jobDescription,
			jobRequirements,
			immediately,
			salaryScaleLevels,
			jobseeker_registration_form,
			certificates,
			age_group,
			contract_type,
			isGenderVisible,
			isMonthlySalaryVisible,
			isMaritalStatusVisible,
			isJoiningDateVisible,
			orgStructureVisibilityLevels,
			isSectorVisible,
			isJobExpiryDateVisible,
			isDrivingLicenseVisible,
			isExperienceLevelVisible,
			isEducationRequirementVisible,
			isJobTypeVisible,
			isLanguagesVisible,
			skills,
			languagesKnown,
			nationalities,
			visaStatus,
			drivingLicense,
			gender,
			maritalStatus,
			criteriaApplicantLocation,
			criteriaAge,
			criteriaApplicantCity,
			criteriaYearOfExperience,
			criteriaApplicantNationality,
			criteriaExperienceLevel,
			criteriaGender,
			criteriaLanguage,
			criteriaAgeGroup,
			criteriaEducationLevel,
			criteriaJobseekerRegistrationForm,
			criteriaSector,
			criteriaFunctionArea,
			nominated_candidates,
			visibleToJobseeker,
			stages,
			stage_template,
			publishingDate,
			hiring_program,
			businessPartners,
			paid_apply,
		} = formData;

		const jobRequestLimited = formData.isJobRequestLimited;
		const basicDetails = {
			org_structure_units: orgStructureLevels
				? (Object.values(orgStructureLevels).filter(value => value) as string[])
				: [],
			title,
			org_structure: orgStructure,
			recruiters: recruiters || [],
			approvers: levelsApprovers?.length ? levelsApprovers : undefined,
			budgeted: !!budgeted,
			number_of_vacancies: numberOfVacancies,
			hiring_managers: hiringManagers?.length ? hiringManagers : undefined,
			business_partners: businessPartners.length ? businessPartners : undefined,
			...(jobRequestLimited && {
				job_request_limited: {
					from: yearMonthDay(jobRequestStartDate),
					to: yearMonthDay(jobRequestEndDate),
				},
			}),
			requisition_type,
			applicants_names,
		};
		const hiddenFields = {
			gender: !!isGenderVisible,
			monthly_salary_range: !!isMonthlySalaryVisible,
			marital_status: !!isMaritalStatusVisible,
			joining_date: !!isJoiningDateVisible,
			org_structure_units: orgStructureVisibilityLevels ? this.convertVisibilityObjectToIDArray(formData) : [],
			sector: !!isSectorVisible,
			expiry_date: !!isJobExpiryDateVisible,
			driving_license: !!isDrivingLicenseVisible,
			experience_level: !!isExperienceLevelVisible,
			minimum_education: !!isEducationRequirementVisible,
			job_type: !!isJobTypeVisible,
			languages: !!isLanguagesVisible,
			date_published: !visibilityFormStatus?.publishingDate ? false : !!publishingDate,
		};
		const benefits = Object.keys(benefitsFormGroup || {}).filter(key => benefitsFormGroup[key]);
		if (basicDetailsOnly) {
			return {
				id,
				suggested,
				job_code,
				job_template,
				basic_details: basicDetails,
				hidden_fields: hiddenFields,
				translations: objectWithoutNullableDataV2(translations),
				job_vacancy_approvers: formData.job_vacancy_approvers?.map(({ approvers }: FinalApprovers) => {
					return {
						admins: approvers,
					};
				}),
			};
		}
		const extraDetails = {
			...(isNotNullable(convertToBePublicDate) && {
				targeted_date_internal_hiring: yearMonthDay(convertToBePublicDate),
			}),
			job_type: jobType,
			contract_period: contractPeriod,
			similar_job_titles:
				similar_job_titles
					?.map((jobTitle: { label: string }) => jobTitle?.label || jobTitle)
					?.filter((label: string) => label) || [],
			similar_majors:
				similar_majors
					?.map((major: { label: string }) => major?.label || major)
					?.filter((label: string) => label) || [],
			job_country: countryOfTheJob,
			job_city: cityOfTheJob,
			sector,
			functional_area: functionalArea,
			minimum_education: minimumEducation,
			experience_level: experienceLevel,
			...(benefits.length && { benefits }),
			start_date: yearMonthDay(jobStartDate),
			expiry_date: yearMonthDay(jobExpiryDate),
			...(isNotNullable(yearsOfExperienceFrom) && { years_of_experience_from: yearsOfExperienceFrom }),
			...(isNotNullable(yearsOfExperienceTo) && { years_of_experience_to: yearsOfExperienceTo }),
			...(isNotNullable(expectedMonthlySalaryFrom) && {
				expected_monthly_salary_from: expectedMonthlySalaryFrom,
			}),
			...(isNotNullable(expectedMonthlySalaryTo) && { expected_monthly_salary_to: expectedMonthlySalaryTo }),
			...(isNotNullable(salaryCurrency) && { salary_currency: salaryCurrency }),
			internal_hiring: internalHiring,
			targeted_org_structures: targetedOrgStructures,
			job_description: jobDescription,
			job_requirements: jobRequirements,
			joining_date: immediately ? yearMonthDay(jobStartDate) : yearMonthDay(formData.joiningDate),
			immediately: !!immediately,
			salary_scale_units: salaryScaleLevels
				? Object.values(salaryScaleLevels).filter(levelUnit => levelUnit)
				: undefined,
			...(jobseeker_registration_form && { jobseeker_registration_form }),
			...(certificates && { certifications: certificates }),
			...(age_group && { age_group }),
			...(contract_type && { contract_type }),
			...(hiring_program && { hiring_program }),
		};
		const preferableFields = {
			skills,
			languages: languagesKnown,
			nationalities,
			visa_status: visaStatus,
			driving_license: !!drivingLicense,
			country: formData.country,
			...(gender && { gender }),
			...(maritalStatus && { marital_status: maritalStatus }),
		};
		const selectionCriteria = {
			applicant_location: !!criteriaApplicantLocation,
			age: !!criteriaAge,
			applicant_city: !!criteriaApplicantCity,
			years_of_experience: !!criteriaYearOfExperience,
			applicant_nationality: !!criteriaApplicantNationality,
			experience_level: !!criteriaExperienceLevel,
			gender: !!criteriaGender,
			language: !!criteriaLanguage,
			age_group: age_group ? !!criteriaAgeGroup : false,
			education_level: !!criteriaEducationLevel,
			jobseeker_registration_form: !!criteriaJobseekerRegistrationForm,
			sector: !!criteriaSector,
			functional_area: !!criteriaFunctionArea,
		};
		const nominatedCandidates = (nominated_candidates || []).map(
			({ first_name, last_name, phone_number, email, cv }: NominatedCandidate) => ({
				first_name,
				last_name,
				phone_number,
				email,
				...(isNotNullable(cv) && { cv }),
			}),
		);
		return {
			id,
			suggested,
			job_code,
			job_template,
			questionnaires: jobQuestionsGroups || undefined,
			basic_details: basicDetails,
			extra_details: extraDetails,
			hidden_fields: hiddenFields,
			preferable: preferableFields,
			selection_criteria: selectionCriteria,
			nominated_candidates: nominatedCandidates,
			visible_to_jobseeker: visibleToJobseeker,
			stages_clone: stages,
			stage_template,
			...(!!isInviewsEnabled &&
				selectedInviewsData && { inviews_job: this.generateInviewsJobsData(formData, selectedInviewsData) }),
			job_extra_fields: jobExtraFields?.length ? jobExtraFields : undefined,
			translations: objectWithoutNullableDataV2(translations),
			job_vacancy_approvers: formData.job_vacancy_approvers?.map(({ approvers }: FinalApprovers) => {
				return {
					admins: approvers,
				};
			}),
			...(this.websiteSettings?.enable_paid_job_applications &&
				paid_apply && {
					paid_apply: {
						enabled: !!paid_apply.enabled,
						amount: Number(paid_apply.amount),
						currency: paid_apply.currency || null,
					},
				}),
		} as JobPost;
	}

	generateInviewsJobsData(
		formData: any,
		selectedInviewsData: SelectedInviewsData,
	): { stage_id: string; inviews_job_post: string; target_profile?: string }[] {
		const inviewsStages: string[] = formData.stages?.filter((stage: string) => {
			return (
				selectedInviewsData?.[`inviews${stage}`] &&
				(selectedInviewsData?.[`inviews_target_profile${stage}`] as string)
			);
		});
		return inviewsStages?.map(inviewsStage => {
			const isAiTechnicalInterview =
				((selectedInviewsData[`inviews_target_profile${inviewsStage}`] as InviewsTargetedProfileGetModel)
					?.target_profile_type as InviewsType)?.key === AI_TECHNICAL_INTERVIEW;
			return {
				stage_id: inviewsStage,
				inviews_job_post: selectedInviewsData?.[`inviews${inviewsStage}`] as string,
				target_profile: selectedInviewsData[`inviews_target_profile${inviewsStage}`] as string,
				interview_language: formData[`inviews_language${inviewsStage}`] as string,
				ai_technical_interview: isAiTechnicalInterview ? (formData.inviews_interview as string) : undefined,
			};
		});
	}

	fromAPIModelToFormModel(
		jobPost: JobPostGETModel,
		websiteSettings: WebsiteSettings,
		queryParams: Params,
		defaultLanguage: string,
		selectedInviewsData: SelectedInviewsData,
		approversLevels: { [key: string]: UnitApprover[] },
	): any {
		// create level units from group
		const orgStructureLevels = {};
		const orgStructureVisibilityLevels = {};
		jobPost?.basic_details?.org_structure_units?.forEach(unit => {
			orgStructureLevels[this.getLevelControlName('orgStructureLevels', unit.level)] = unit._id;
			orgStructureVisibilityLevels[
				this.getLevelControlName('orgStructureVisibilityLevels', unit.level)
			] = !!jobPost.hidden_fields?.org_structure_units?.includes(unit._id);
		});
		// create approvers form groups values
		const approversFormGroup = {};
		jobPost?.basic_details?.approvers?.forEach((approver: any) => {
			const approverUnit = jobPost.basic_details.org_structure_units?.find(unit => unit._id === approver.unit_id);
			const levelId = approverUnit?.level?._id || '';
			const unitApprovers =
				approversFormGroup[
					this.getLevelControlName('orgStructureLevelApprovers', approverUnit?.level as Level)
				] || [];
			if (!approversLevels[levelId]) {
				approversLevels[levelId] = [approver];
			} else {
				approversLevels[levelId].push(approver);
			}
			approver.admins.forEach((admin: Admin) => {
				unitApprovers.push(admin._id);
			});
			approversFormGroup[
				this.getLevelControlName('orgStructureLevelApprovers', approverUnit?.level as Level)
			] = unitApprovers;
		});

		// create hiring managers form groups values
		const hiringManagersFormGroup = {};
		jobPost?.basic_details?.hiring_managers?.forEach(hiringManager => {
			const hiringManagerUnit = jobPost.basic_details.org_structure_units?.find(
				unit => unit._id === hiringManager.unit_id,
			);
			const unitHiringManagers =
				hiringManagersFormGroup[
					this.getLevelControlName('orgStructureLevelHiringManagers', hiringManagerUnit?.level as Level)
				] || [];
			hiringManager.admins.forEach(admin => {
				unitHiringManagers.push(admin._id);
			});
			hiringManagersFormGroup[
				this.getLevelControlName('orgStructureLevelHiringManagers', hiringManagerUnit?.level as Level)
			] = unitHiringManagers;
		});
		const businessPartnersFormGroup = {};
		jobPost?.basic_details?.business_partners?.forEach(businessPartner => {
			const businessPartnerUnit = jobPost.basic_details.org_structure_units?.find(
				({ _id }) => _id === businessPartner.unit_id,
			);
			if (!businessPartnerUnit?.level) {
				return;
			}
			const unitBusinessPartners =
				businessPartnersFormGroup[
					this.getLevelControlName('orgStructureLevelBusinessPartners', businessPartnerUnit.level as Level)
				] || [];
			businessPartner?.admins?.forEach(admin => {
				unitBusinessPartners.push(admin._id);
			});
			businessPartnersFormGroup[
				this.getLevelControlName('orgStructureLevelBusinessPartners', businessPartnerUnit.level as Level)
			] = unitBusinessPartners;
		});
		const extraDetails = jobPost?.extra_details
			? {
					convertToBePublicDate: generateDateObject(jobPost.extra_details?.targeted_date_internal_hiring),
					jobType: jobPost.extra_details.job_type?._id,
					contractPeriod: jobPost.extra_details.contract_period?._id,
					similar_job_titles: jobPost.extra_details.similar_job_titles || [],
					similar_majors: jobPost.extra_details.similar_majors || [],
					jobTypeItem: jobPost.extra_details.job_type,
					countryOfTheJob: jobPost.extra_details.job_country?._id,
					countryOfTheJobItem: jobPost.extra_details.job_country,
					cityOfTheJob: jobPost.extra_details.job_city?.map((city: City) => city._id),
					cityOfTheJobItem: jobPost.extra_details.job_city,
					sector: jobPost.extra_details.sector?._id,
					sectorItem: jobPost.extra_details.sector,
					functionalArea: jobPost.extra_details.functional_area?._id,
					functionalAreaItem: jobPost.extra_details.functional_area,
					minimumEducation: jobPost.extra_details.minimum_education?._id,
					minimumEducationItem: jobPost.extra_details.minimum_education,
					experienceLevel: jobPost.extra_details.experience_level?._id,
					experienceLevelItem: jobPost.extra_details.experience_level,
					benefitsFormGroup: jobPost.extra_details.benefits?.reduce((acc: any, benefit: any) => {
						acc[benefit._id] = true;
						return acc;
					}, {}),
					jobStartDate: generateDateObject(jobPost.extra_details.start_date),
					jobExpiryDate: generateDateObject(jobPost.extra_details.expiry_date),
					yearsOfExperienceFrom: jobPost.extra_details.years_of_experience_from,
					yearsOfExperienceTo: jobPost.extra_details.years_of_experience_to,
					expectedMonthlySalaryFrom: jobPost.extra_details.expected_monthly_salary_from,
					expectedMonthlySalaryTo: jobPost.extra_details.expected_monthly_salary_to,
					salaryCurrency:
						jobPost.extra_details.salary_currency?._id || websiteSettings.default_currency_obj?._id,
					salaryCurrencyItem: jobPost.extra_details.salary_currency,
					internalHiring: jobPost.extra_details.internal_hiring,
					targetedOrgStructuresItems: jobPost.extra_details.targeted_org_structures,
					targetedOrgStructures: jobPost.extra_details.targeted_org_structures?.map(
						orgStructure => orgStructure?._id,
					),
					jobDescription:
						jobPost?.translations?.[defaultLanguage]?.job_description ||
						jobPost.extra_details.job_description,
					jobRequirements:
						jobPost?.translations?.[defaultLanguage]?.job_requirements ||
						jobPost?.extra_details?.job_requirements,
					joiningDate: jobPost.extra_details.immediately
						? generateDateObject(jobPost.extra_details.start_date)
						: generateDateObject(jobPost.extra_details.joining_date),
					immediately: jobPost.extra_details.immediately,
					salaryScaleLevels: jobPost?.extra_details?.salary_scale_units || [],
					age_group: jobPost.extra_details.age_group?._id,
					jobseeker_registration_form: jobPost.extra_details.jobseeker_registration_form,
					certificates: jobPost.extra_details.certifications?.map(certificate => certificate._id),
					contract_type: jobPost.extra_details.contract_type?._id,
					contract_typeItem: jobPost.extra_details.contract_type,
					hiring_program: jobPost?.extra_details?.original_hiring_program?._id,
			  }
			: null;
		const preferable = jobPost.preferable
			? {
					skills: jobPost.preferable.skills?.map((unit: any) => unit._id),
					skillsItem: jobPost.preferable.skills,
					nationalities: jobPost.preferable.nationalities?.map((unit: any) => unit._id),
					nationalitiesItem: jobPost.preferable.nationalities,
					visaStatus: jobPost.preferable.visa_status?._id,
					visaStatusItem: jobPost.preferable.visa_status,
					drivingLicense: jobPost.preferable.driving_license,
					country: jobPost.preferable.country?._id,
					countryItem: jobPost.preferable.country,
					gender: jobPost.preferable.gender?._id,
					genderItem: jobPost.preferable.gender,
					maritalStatus: jobPost.preferable.marital_status?._id,
					martialStatusItem: jobPost.preferable.marital_status,
			  }
			: null;
		const selectionCriteria = jobPost.selection_criteria
			? {
					criteriaApplicantLocation: !!jobPost.selection_criteria.applicant_location,
					criteriaAge: !!jobPost.selection_criteria.age,
					criteriaApplicantCity: !!jobPost.selection_criteria.applicant_city,
					criteriaYearOfExperience: !!jobPost.selection_criteria.years_of_experience,
					criteriaApplicantNationality: !!jobPost.selection_criteria.applicant_nationality,
					criteriaExperienceLevel: !!jobPost.selection_criteria.experience_level,
					criteriaGender: !!jobPost.selection_criteria.gender,
					criteriaLanguage: !!jobPost.selection_criteria.language,
					criteriaAgeGroup: !!jobPost.selection_criteria.age_group,
					criteriaEducationLevel: !!jobPost.selection_criteria.education_level,
					criteriaJobseekerRegistrationForm: !!jobPost.selection_criteria.jobseeker_registration_form,
					criteriaSector: !!jobPost.selection_criteria.sector,
					criteriaFunctionArea: !!jobPost.selection_criteria.functional_area,
			  }
			: null;
		const jobRequestLimited = !!jobPost.basic_details?.job_request_limited?.from;
		const jobPostFormModel = {
			job_code: jobPost.job_code,
			job_template: jobPost.job_template,
			// basic_details
			orgStructureLevels,
			orgStructureLevelsItem: jobPost.basic_details.org_structure_units,
			title: jobPost.translations?.[defaultLanguage]?.title || jobPost.basic_details.title,
			orgStructure: jobPost.basic_details.org_structure?._id,
			recruiters: jobPost.basic_details.recruiters?.map((unit: any) => unit._id),
			recruitersItem: jobPost.basic_details.recruiters,
			levelsApprovers: jobPost.basic_details.approvers?.map((unit: any) => unit._id),
			orgStructureLevelApprovers: approversFormGroup,
			orgStructureLevelHiringManagers: hiringManagersFormGroup,
			orgStructureLevelBusinessPartners: businessPartnersFormGroup,
			levelsApproversItem: jobPost.basic_details.approvers,
			budgeted: jobPost.basic_details.budgeted,
			numberOfVacancies: jobPost.basic_details.number_of_vacancies,
			isJobRequestLimited: jobRequestLimited,
			...(jobRequestLimited && {
				jobRequestStartDate: generateDateObject(jobPost.basic_details.job_request_limited.from),
			}),
			...(jobRequestLimited && {
				jobRequestEndDate: generateDateObject(jobPost.basic_details.job_request_limited.to),
				businessPartners: websiteSettings.enable_business_partner
					? jobPost.basic_details.business_partners?.map((unit: any) => unit._id)
					: [],
			}),
			hiringManagers: jobPost.basic_details.hiring_managers?.map((unit: any) => unit._id),
			hiringManagersItem: jobPost.basic_details.hiring_managers,
			jobQuestionsGroups: jobPost.questionnaires?.map(({ _id }) => _id),
			selectedQuestionnaires: jobPost.questionnaires,
			// extra_details
			...extraDetails,
			// preferable
			...preferable,
			// selection_criteria
			...selectionCriteria,
			// nominated candidates
			nominated_candidates: jobPost.nominated_candidates.map(nominatedCandidate => {
				return {
					_id: nominatedCandidate._id,
					invited: nominatedCandidate.invited,
					applied: nominatedCandidate.applied,
					first_name: nominatedCandidate.first_name,
					last_name: nominatedCandidate.last_name,
					email: nominatedCandidate.email,
					phone_number: nominatedCandidate.phone_number,
					cv: nominatedCandidate.cv,
					jobseeker: nominatedCandidate?.jobseeker,
				};
			}),
			...(jobPost.job_extra_fields && { jobExtraFields: jobPost.job_extra_fields }),
			// visible_to_jobseeker
			visibleToJobseeker: jobPost.visible_to_jobseeker,
			hiddenFields: jobPost.hidden_fields,
			orgStructureVisibilityLevels,
			// stages clone
			stage_template: jobPost.stage_template?._id,
			stages_clone: jobPost.stages_clone,
			requisition_type: queryParams?.requisition_type
				? queryParams?.requisition_type
				: jobPost.basic_details.requisition_type || REQUISITION_TYPES.NEW_VACANCY,
			applicants_names: queryParams?.requisition_type
				? Array.isArray(queryParams?.applicants_names)
					? queryParams?.applicants_names
					: [queryParams?.applicants_names]
				: jobPost.basic_details.applicants_names,
			number_of_applicants: queryParams?.requisition_type
				? Array.isArray(queryParams?.applicants_names)
					? queryParams?.applicants_names?.length
					: 1
				: jobPost.basic_details.applicants_names?.length,
			...(websiteSettings.enable_paid_job_applications && {
				paid_apply: jobPost.paid_apply
					? {
							enabled: !!jobPost.paid_apply.enabled,
							amount: jobPost.paid_apply.amount ?? null,
							currency: jobPost.paid_apply.currency?._id ?? null,
					  }
					: { enabled: false, amount: null, currency: null },
				paidApplyCurrencyItem: jobPost.paid_apply?.currency,
			}),
		};
		if (websiteSettings?.inviews_settings?.enabled) {
			if (jobPost?.extra_details?.job_country?.inviews_id) {
				selectedInviewsData.country = jobPost?.extra_details?.job_country?.inviews_id;
			}
			if (jobPost?.extra_details?.job_city?.[0]) {
				const city = jobPost.extra_details.job_city[0];
				selectedInviewsData.city = city._id === ALL_OPTIONS_ID ? city._id : city?.inviews_id || '';
			}
			if (jobPost?.extra_details?.sector?.inviews_id) {
				selectedInviewsData.sector = jobPost?.extra_details?.sector?.inviews_id;
			}
			jobPost?.inviews_job?.forEach(job => {
				selectedInviewsData[`inviews${job.stage_id}`] = job.inviews_job_post;
				selectedInviewsData[`inviews_target_profile${job.stage_id}`] = job.target_profile;
				selectedInviewsData[`inviews_language${job.stage_id}`] = job.interview_language;
				(jobPostFormModel as any)[`inviews_target_profile${job.stage_id}`] = job.target_profile?._id;
				const aiTechnicalInterview = job.ai_technical_interview;
				if (aiTechnicalInterview) {
					(jobPostFormModel as any).ai_inviews_language = job.interview_language;
					selectedInviewsData.inviews_interview = aiTechnicalInterview as string;
				}
			});
		}
		return jobPostFormModel;
	}

	validateFromToFields(toKey: string, toMinValue: number, schemas: InputBase[]): void {
		const toField = schemas.find(schema => schema.key === toKey);
		if (toField && toField.validation) {
			toField.validation.min = toMinValue;
			toField.keyReference = Math.random();
		}
	}

	getStages(): Observable<Stage[]> {
		return this.http.get<Stage[]>(apiPaths.admin.jobPosting.getStages);
	}
	convertVisibilityObjectToIDArray(formData: any): string[] {
		const orgStructureLevels = Object.values(formData?.orgStructureLevels);
		return Object.values(formData?.orgStructureVisibilityLevels)
			.map((value, index) => {
				return value ? orgStructureLevels[index] : '';
			})
			.filter(value => value) as string[];
	}

	getContractJobTypeId({ docs }: { docs: Item[] }): string {
		return docs.find(type => type?.job_seeker_value?.includes(JOB_POST_CONTRACT_TYPE))?._id || '';
	}
}
