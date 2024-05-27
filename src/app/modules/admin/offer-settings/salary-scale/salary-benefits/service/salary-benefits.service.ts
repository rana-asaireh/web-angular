import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { FilterStatusOptions } from '@shared/models/user.model';
import { Benefit, BenefitItem, JobBenefit, SubBenefit } from '@shared/models/job-benefit.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SALARY_BENEFITS_VALUES } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';

@Injectable({
	providedIn: 'root',
})
export class SalaryBenefitsService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	optionsList: any[] = [];

	/**
	 * get salary benefits
	 * @return Observable
	 */
	getSalaryBenefits(status: string = FilterStatusOptions.ACTIVE, page?: number): Observable<JobBenefit> {
		return this.http
			.get(`${apiPaths.admin.offerSettings.salaryBenefitsList}?status=${status}&page=${page}&sort=created_at:-1`)
			.pipe(
				map((data: any) => {
					const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
					data.docs.forEach((benefitItem: BenefitItem) => {
						benefitItem.benefits.forEach((benefit: Benefit) => {
							benefit.name = benefit.translations?.[currentLanguage]?.name;
							benefit.sub_benefits.forEach((subBenefit: SubBenefit) => {
								subBenefit.name = subBenefit.translations?.[currentLanguage]?.name;
							});
						});
					});
					return data as JobBenefit;
				}),
			);
	}

	/**
	 * get salary benefit item
	 * @return Observable
	 */
	getSalaryBenefitItem(id: string): Observable<BenefitItem> {
		return this.http.get(apiPaths.admin.offerSettings.getSalaryBenefit.replace('{id}', id)).pipe(
			map((data: any) => {
				const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
				data.benefits.forEach((benefit: Benefit) => {
					benefit.name = benefit.translations?.[currentLanguage]?.name;
				});
				return data as BenefitItem;
			}),
		);
	}

	generateBenefitPayload(salaryBenefitsData: any): any {
		const salaryScaleUnits: string[] = Object.values(salaryBenefitsData.salary_scale_units).filter(
			unit => unit,
		) as string[];
		return {
			name: salaryBenefitsData.name,
			salary_scale_units: salaryScaleUnits,
			organization_structure: salaryBenefitsData.mainInfo.org_structure,
			country:
				salaryBenefitsData.mainInfo.country && salaryBenefitsData.mainInfo.country.length
					? salaryBenefitsData.mainInfo.country
					: undefined,
			city:
				salaryBenefitsData.mainInfo.city && salaryBenefitsData.mainInfo.city.length
					? salaryBenefitsData.mainInfo.city
					: undefined,
			candidate_nationalities: salaryBenefitsData.mainInfo.nationality,
			benefits: salaryBenefitsData.mainBenefits.map((benefit: any) => {
				const benefitTranslation = {};
				benefit.translations.forEach((translation: any) => {
					benefitTranslation[Object.keys(translation)[0]] = Object.values(translation)[0];
				});
				return {
					name: benefitTranslation[LANGUAGE.AR.toUpperCase()]?.name
						? benefitTranslation[LANGUAGE.AR.toUpperCase()]?.name
						: benefit[LANGUAGE.EN.toUpperCase()]?.name,
					translations: benefitTranslation,
					type: benefit.percentage
						? SALARY_BENEFITS_VALUES.PERCENTAGE
						: benefit.amount
						? SALARY_BENEFITS_VALUES.AMOUNT
						: benefit.formula
						? SALARY_BENEFITS_VALUES.COMBINED
						: SALARY_BENEFITS_VALUES.FREE_TEXT,
					sub_benefits: benefit?.subBenefits?.map((subBenefit: any) => {
						const subBenefitTranslation = {};
						subBenefit.translations.forEach((translation: any) => {
							subBenefitTranslation[Object.keys(translation)[0]] = Object.values(translation)[0];
						});
						return {
							name: subBenefitTranslation[LANGUAGE.AR.toUpperCase()]?.name
								? subBenefitTranslation[LANGUAGE.AR.toUpperCase()]?.name
								: subBenefit[LANGUAGE.EN.toUpperCase()]?.name,
							translations: subBenefitTranslation,
							percentage: subBenefit.percentage,
						};
					}),
					details: {
						percentage: benefit.percentage ? benefit.percentage : null,
						amount: benefit.amount ? benefit.amount : null,
						formula: benefit.formula ? benefit.formula : null,
					},
				};
			}),
		};
	}

	/**
	 * create salary benefits
	 * @return Observable
	 */
	createBenefit(salaryBenefitsData: any): Observable<any> {
		const payload = this.generateBenefitPayload(salaryBenefitsData);
		return this.http.post(apiPaths.admin.offerSettings.createSalaryBenefit, payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update salary benefits
	 * @return Observable
	 */
	updateBenefit(salaryBenefitsData: any, benefitId: string): Observable<any> {
		const payload = this.generateBenefitPayload(salaryBenefitsData);
		return this.http.put(apiPaths.admin.offerSettings.updateSalaryBenefit.replace('{id}', benefitId), payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * delete / restore salary benefits
	 * @return Observable
	 */
	deleteSalaryBenefits(benefit: any): Observable<any> {
		return this.http
			.delete(
				apiPaths.admin.offerSettings.deleteSalaryBenefit.replace('{id}', benefit._id) +
					(benefit.deleted ? '?_restore=' + true : ''),
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * get salary scale units
	 * @return Observable
	 */
	getSalaryScaleUnits(): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.salaryScaleLevels).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	// fill options list of drop down
	fillDropDownOptions(listArray: any): any {
		this.optionsList = [];
		listArray.map((item: any, index: number) => {
			this.optionsList.push({
				id: index,
				key: item._id,
				value: item.job_seeker || item.name,
			});
		});

		return this.optionsList;
	}
}
