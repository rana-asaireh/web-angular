import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { yearMonthDay } from '@shared/utilities/dates';
import { FormGroup } from '@angular/forms';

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
		return this.http.get(`${apiPaths.jobSeeker.getCompleteSignupValues}/${order + 1 > 4 ? 4 : order + 1}`).pipe(
			map((data: any) => {
				data.sections.map((section: any) => {
					section.fields.value = section.value;
					this.stepSectionsValues[section.label] = section.fields;
				});

				return { sectionSchema: data, stepSectionsValues: this.stepSectionsValues };
			}),
		);
	}

	// generate complete registration payload dynamically
	generatePayload(sections: any, formGroup: FormGroup, activeStep: number): any {
		if (formGroup.value.personal_information && !formGroup.value.personal_information.ex_employee) {
			delete formGroup.value.personal_information.employee_id;
		}

		if (formGroup.value.professional_experience && !formGroup.value.professional_experience.prior_work_experience) {
			delete formGroup.value.work_experiences;
		}

		return {
			order: activeStep + 1,
			sections: sections.map((section: any): any => {
				if (section.label === 'languages' || section.label === 'skills') {
					return {
						name: section.label,
						fields: { [section.label]: formGroup.value[section.label] },
					};
				} else if (section.label === 'cvs') {
					return {
						name: section.label,
						fields: {
							cvs: [
								{
									...formGroup.value.cvs,
								},
							],
						},
					};
				} else if (section.label === 'education_information' || section.label === 'work_experiences') {
					if (section.label === 'education_information') {
						return {
							name: section.label,
							fields: {
								education_information: formGroup?.value[section.label]?.map((education: any) => {
									if (!education.currently_studying) {
										education.currently_studying = false;
									}
									if (education.start_date) {
										education.start_date = yearMonthDay(education.start_date);
									}
									if (education.end_date) {
										education.end_date = yearMonthDay(education.end_date);
									}
									return education;
								}),
							},
						};
					} else if (section.label === 'work_experiences') {
						return {
							name: section.label,
							fields: {
								work_experiences: formGroup?.value[section.label]?.map((experience: any) => {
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
								return { [section.label]: formGroup.value[section.label] };
							} else {
								if (field.name === 'date_of_birth') {
									formGroup.value[section.label][field.name] = yearMonthDay(
										formGroup.value[section.label][field.name],
									);
								} else if (field.name === 'mobile_number') {
									formGroup.value[section.label][field.name] =
										formGroup.value[section.label][field.name];
								}

								return { [field.name]: formGroup.value[section.label][field.name] };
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
		console.log(stepData);

		// remove falsy values from payload
		stepData.sections?.forEach((section: any) => {
			if (Array.isArray(section?.fields)) {
				const tempFields: any = [];
				section?.fields?.forEach((field: any) => {
					// console.log(field)
					for (const [key, value] of Object.entries(field)) {
						// console.log(key)
						if (value !== undefined && value !== null && value !== '') {
							tempFields.push({ [key]: value });
						}
					}

					section.fields = tempFields;
				});
			} else {
				// for cases like languages and skills
				for (const [key, value] of Object.entries(section.fields)) {
					if ((Array.isArray(value) && !value.length) || (value === undefined && key)) {
						section.fields = [];
					}
				}
			}
		});

		console.log(stepData.sections);

		return this.http.put(apiPaths.jobSeeker.submitProfileStepData, stepData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	// fill options list of drop down
	fillDropDownOption(listArray: any): Promise<any> {
		this.optionsList = [];
		return new Promise(resolve => {
			listArray.map((item: any, index: number) => {
				this.optionsList.push({
					id: index,
					key: item._id,
					value: item.job_seeker,
				});
				resolve(this.optionsList);
			});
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
}
