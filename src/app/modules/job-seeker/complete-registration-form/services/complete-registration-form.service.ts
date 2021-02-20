import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { YearMonthDay } from '@shared/utilities/dates';
import { FormGroup } from '@angular/forms';

@Injectable({
	providedIn: 'root',
})
export class CompleteRegistrationFormService {
	constructor(private http: HttpClient) {}
	arr: any = [];
	obj: any = {};
	/**
	 * get complete signup form schema
	 * @return Observable
	 */
	getFormSchema(): Observable<any> {
		return this.http.get(apiPaths.jobSeeker.getCompleteSignupSchema).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get form values
	 * @return Observable
	 */
	getFormValues(order: number): Observable<any> {
		this.arr = [];
		return this.http.get(`${apiPaths.jobSeeker.getCompleteSignupValues}/${order + 1}`).pipe(
			map((data: any) => {
				data.sections.map((section: any) => {
					// this.arr.push({[section.label]: section.fields})
					this.obj[section.label] = section.fields;
					// return {
					// 	[section.label]: section.fields
					// }
				});
				return this.obj;
			}),
		);
	}

	// generate complete registration payload dynamically
	generatePayload(step: any, formGroup: FormGroup): any {
		console.log(step);
		const schema = {
			order: step.order,
			sections: step.sections.map((section: any): any => {
				console.log(section.fields);
				console.log(section.label);
				if (section.label === 'languages' || section.label === 'skills') {
					return {
						name: section.label,
						fields: { [section.label]: formGroup.value[section.label] },
					};
				} else if (section.label === 'education_information' || section.label === 'work_experiences') {
					if (section.label === 'education_information') {
						return {
							name: section.label,
							fields: {
								education_information: formGroup.value[section.label].map((education: any) => {
									console.log(education);
									if (!education.currently_studying) {
										education.currently_studying = false;
									}
									if (education.start_date) {
										education.start_date = YearMonthDay(education.start_date);
									}
									if (education.end_date) {
										education.end_date = YearMonthDay(education.end_date);
									}
									return education;
								}),
							},
						};
					} else if (section.label === 'work_experiences') {
						return {
							name: section.label,
							fields: {
								work_experiences: formGroup.value[section.label].map((experience: any) => {
									if (!experience.to_date) {
										experience.to_date = false;
									}
									if (experience.start_date) {
										console.log('in start date');
										experience.start_date = YearMonthDay(experience.start_date);
									}
									if (experience.end_date) {
										console.log('in start date');
										experience.end_date = YearMonthDay(experience.end_date);
									}
									return experience;
								}),
							},
						};
					}
				} else {
					return {
						name: section.label,
						fields: section.fields.map((field: any) => {
							if (section.label === 'driving_license') {
								return { driving_license: formGroup.value[section.label] === 'yes' };
							} else if (section.label === 'highest_education') {
								console.log(section.label);
								console.log(formGroup.value[section.label]);
								return { [section.label]: formGroup.value[section.label] };
							} else {
								if (field.name === 'date_of_birth') {
									formGroup.value[section.label][field.name] = YearMonthDay(
										formGroup.value[section.label][field.name],
									);
								} else if (field.name === 'mobile_number') {
									console.log(formGroup.value[section.label][field.name].internationalNumber);
									console.log(formGroup.value[section.label]);
									formGroup.value[section.label][field.name] =
										formGroup.value[section.label][field.name].internationalNumber;
								} else if (
									field.name === 'do_you_have_prior_work_experience' ||
									field.name === 'are_you_an_ex_employee'
								) {
									formGroup.value[section.label][field.name] =
										formGroup.value[section.label][field.name] === 'yes';
								}
								// console.log(formGroup.value[section.label][field.name])
								// console.log(field.name)
								// return
								return { [field.name]: formGroup.value[section.label][field.name] };
							}
						}),
					};
				}
			}),
		};

		console.log(schema);
		return schema;
	}

	/**
	 * submit complete profile step
	 * @return Observable
	 */
	update(stepData: any): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.submitProfileStepData, stepData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
