import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { yearMonthDay } from '@shared/utilities/dates';

@Injectable({
	providedIn: 'root',
})
export class CompleteRegistrationFormService {
	constructor(private http: HttpClient) {}
	stepSectionsValues: any = {};
	optionsList: any = [];
	/**
	 * get form values
	 * @return Observable
	 */
	getFormValues(order: number): Observable<any> {
		return this.http
			.get(`${apiPaths.jobSeeker.registrationForm.getStepData}/${order + 1 > 4 ? 4 : order + 1}`)
			.pipe(
				map((data: any) => {
					data.sections.map((section: any) => {
						if (section.value) {
							section.fields.value = section.value;
						}
						this.stepSectionsValues[section.label] = section.fields;
					});
					return { sectionSchema: data, stepSectionsValues: this.stepSectionsValues };
				}),
			);
	}

	// generate complete registration payload dynamically
	generatePayload(sections: any, formGroup: any, activeStep: number): any {
		if (formGroup?.personal_information && !formGroup.personal_information.ex_employee) {
			delete formGroup.personal_information.employee_id;
		}

		if (formGroup.professional_experience && !formGroup.professional_experience.prior_work_experience) {
			delete formGroup.work_experiences;
		}

		return {
			order: activeStep + 1,
			sections: sections.map((section: any): any => {
				if (section.label === 'languages') {
					return {
						name: section.label,
						fields: { [section.label]: formGroup[section.label] },
					};
				} else if (section.label === 'skills') {
					return {
						name: section.label,
						fields: {
							[section.label]: formGroup[section.label].map((skill: any) => {
								return { level: skill.level, skill: skill?.skill?.label || skill?.skill };
							}),
						},
					};
				} else if (section.label === 'cvs') {
					return {
						name: section.label,
						fields: {
							cvs: [
								{
									...formGroup.cvs,
								},
							],
						},
					};
				} else if (section.label === 'education_information' || section.label === 'work_experiences') {
					if (section.label === 'education_information') {
						return {
							name: section.label,
							fields: {
								education_information: formGroup[section.label]?.map((education: any) => {
									if (education?.university_or_school?.length) {
										education.university_or_school =
											education.university_or_school[0]?.id ||
											education.university_or_school[0]?.name ||
											education.university_or_school[0];
									}
									if (!education.currently_studying) {
										education.currently_studying = false;
									}
									if (education.start_date) {
										education.start_date = yearMonthDay(education.start_date);
									} else {
										education.start_date = null;
									}
									if (education.end_date) {
										education.end_date = education.currently_studying
											? new Date()
											: yearMonthDay(education.end_date);
									}
									return education;
								}),
							},
						};
					} else if (section.label === 'work_experiences') {
						return {
							name: section.label,
							fields: {
								work_experiences: formGroup[section.label]?.map((experience: any) => {
									if (!experience.currently_working) {
										experience.currently_working = false;
									}
									if (!experience.default) {
										experience.default = false;
									}
									if (experience.start_date) {
										experience.start_date = yearMonthDay(experience.start_date);
									}
									if (experience.end_date) {
										experience.end_date = yearMonthDay(experience.end_date);
									}
									return experience;
								}),
							},
						};
					}
				} else {
					return {
						name: section.label,
						fields: section?.fields?.map((field: any) => {
							if (section.label === 'highest_education' || section.label === 'driving_license') {
								return { [section.label]: formGroup[section.label] };
							} else {
								if (field.name === 'date_of_birth') {
									formGroup[section.label][field.name] = yearMonthDay(
										formGroup[section.label][field.name],
									);
								} else if (field.name === 'mobile_number') {
									formGroup[section.label][field.name] = formGroup[section.label][field.name];
								}

								return { [field.name]: formGroup[section.label][field.name] };
							}
						}),
					};
				}
			}),
		};
	}

	/**
	 * submit complete profile step
	 * @return Observable
	 */
	update(stepData: any): Observable<any> {
		// make falsy values equals null
		stepData.sections?.forEach((section: any) => {
			if (Array.isArray(section?.fields)) {
				section?.fields?.forEach((field: any) => {
					for (const [key, value] of Object.entries(field)) {
						if (value === undefined || value === null || value === '') {
							field[key] = null;
						}
					}
				});
			} else {
				// for cases like languages and skills
				for (const [key, value] of Object.entries(section.fields)) {
					if ((Array.isArray(value) && !value.length) || (value === undefined && key)) {
						section.fields = [];
					} else if (Array.isArray(value) && value.length) {
						value.forEach((itemValue: any) => {
							for (const [arrayKey, arrayValue] of Object.entries(itemValue)) {
								if (
									arrayValue === '' ||
									arrayValue === undefined ||
									(Array.isArray(arrayValue) && !arrayValue.length) ||
									(!Array.isArray(arrayValue) &&
										typeof arrayValue === 'object' &&
										!Object.entries([]).length)
								) {
									itemValue[arrayKey] = null;
								}
							}
						});
					}
				}
			}
		});

		return this.http.put(apiPaths.jobSeeker.submitOldProfileStepData, stepData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	// fill options list of drop down
	fillDropDownOption(listArray: any): Promise<any> {
		this.optionsList = [];
		return new Promise(resolve => {
			if (listArray.length) {
				listArray.map((item: any, index: number) => {
					this.optionsList.push({
						id: index,
						key: item._id || item.toString(),
						value: item.job_seeker || item.toString(),
						job_seeker_value: item?.job_seeker_value || item.job_seeker,
					});
					resolve(this.optionsList);
				});
			} else {
				resolve([]);
			}
		});
	}

	// get validation from backend fields
	getFieldValidation(fieldName: string, fields: any): any {
		const fieldData = fields.filter((field: any) => field.name === fieldName);
		if (fieldData) {
			if (fieldData[0] && fieldData[0].validations) {
				return fieldData[0].validations;
			}
			return { exists: false };
		}
		return { exists: false };
	}

	getFieldValue(fieldName: string, formData: any): any {
		const fieldData = formData.filter((field: any) => field.name === fieldName);

		if (fieldData) {
			return fieldData[0]?.value;
		}
		return '';
	}
}
