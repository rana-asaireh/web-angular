import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Approver, ApproversData, HiringOfferModel } from '@shared/models/hiring-offer.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { CalculatedBenefit, CalculatedBenefits, CalculatedBenefitsResponse } from '@shared/models/benefits.model';

@Injectable({
	providedIn: 'root',
})
export class ApplicationDetailService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	/**
	 * get offer letters list
	 * @return Observable
	 */
	getOfferLetters(filter: {} = {}): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.getAll, { params: filter }).pipe(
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

	/**
	 * calculate benefits
	 * @return Observable
	 */
	calculateBenefits(applicationId: string, params?: any): Observable<CalculatedBenefitsResponse> {
		return this.http
			.get<CalculatedBenefitsResponse>(
				`${apiPaths.admin.offerSettings.calculateBenefits.replace('{id}', applicationId)}`,
				params ? { params } : {},
			)
			.pipe(
				map((data: CalculatedBenefitsResponse) => {
					data.all_benefits.forEach((row: CalculatedBenefits) => {
						row.benefits.forEach((benefit: CalculatedBenefit) => {
							benefit.name =
								benefit.translations?.[
									this.currentUserService.getCurrentLanguage().toUpperCase()
								]?.name;
							benefit.sub_benefits?.forEach((subBenefit: CalculatedBenefit) => {
								subBenefit.name =
									subBenefit.translations?.[
										this.currentUserService.getCurrentLanguage().toUpperCase()
									]?.name;
							});
						});
					});
					return data;
				}),
			);
	}

	/**
	 * preview document-based offer letter
	 * @return Observable
	 */
	previewOfferLetterDocument(applicationId: string, offerData: any): Observable<any> {
		return this.http
			.get(apiPaths.admin.talentAcquisition.previewJobOfferDocument.replace('{id}', applicationId), {
				params: offerData,
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * generate new offer letter
	 * @return Observable
	 */
	generateOfferLetter(applicationId: string, offerData: any): Observable<any> {
		return this.http
			.post(apiPaths.admin.talentAcquisition.generateJobOffer.replace('{id}', applicationId), offerData)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * get applications offers
	 * @return Observable
	 */
	getApplicationOffersHistory(
		applicationId: string,
		currentStageId: string,
		active: boolean = true,
	): Observable<any> {
		const params: any = {
			stage: currentStageId,
			active,
		};
		return this.http
			.get<HiringOfferModel[]>(
				apiPaths.admin.talentAcquisition.getApplicationOffersHistory.replace('{id}', applicationId),
				{
					params,
				},
			)
			.pipe(
				map((data: HiringOfferModel[]) => {
					/*
					 * approved = 3 => waiting [approver , jobseeker] still not required from them to approve
					 * approved = 2 => pending should do action [accept, reject]
					 * approved = 1 => accepted
					 * approved = 0 => rejected
					 * */

					data.forEach((offer: HiringOfferModel) => {
						offer.Approvers.map((approverToFormat: ApproversData) => {
							const matchedApprover = offer.approvers.find((approver: Approver) => {
								return approver.approver === approverToFormat._id;
							});

							if (matchedApprover) {
								approverToFormat.approved = matchedApprover.approved;
								approverToFormat.reason = matchedApprover.reason;
								approverToFormat.shared_at = matchedApprover.shared_at;
								approverToFormat.order = matchedApprover.order;
							}
						});
					});

					return data as HiringOfferModel[];
				}),
			);
	}

	/**
	 * share offer letter with approvals | candidate
	 * @return Observable
	 */
	shareOfferLetter($event: any): Observable<any> {
		const shareWithApi = $event.isApproversFirst
			? apiPaths.admin.talentAcquisition.shareOfferWithApprovers.replace('{id}', $event.selectedOfferId)
			: apiPaths.admin.talentAcquisition.shareOfferWithCandidate.replace('{id}', $event.selectedOfferId);

		return this.http.put(shareWithApi, {}).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update offer approvers
	 * @return Observable
	 */
	updateOfferApprovers($event: any): Observable<any> {
		return this.http.put(
			apiPaths.admin.talentAcquisition.updateOfferApprovers.replace('{id}', $event.applicationId),
			{
				approvers: $event.approvers.map((approver: { approver: string }, index: number) => {
					return {
						approver: approver.approver,
						order: index,
					};
				}),
			},
		);
	}

	/**
	 * generate salary scale
	 * @return Observable
	 */
	generateSalaryScale(params?: any): Observable<any> {
		return this.http.get(`${apiPaths.admin.offerSettings.generateSalaryRange}`, params ? { params } : {}).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get offer information
	 * @return Observable
	 */
	getOfferInformation(applicationId: string): Observable<any> {
		return this.http.get(apiPaths.admin.talentAcquisition.offerInformation.replace('{id}', applicationId)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * do action on offer from recruiter side
	 * @return Observable
	 */
	offerActionForApprovers(body?: any): Observable<any> {
		return this.http
			.put(apiPaths.admin.talentAcquisition.offerActionForApprovers.replace('{id}', body.offerId), body)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * do action on offer from jobseeker side
	 * @return Observable
	 */
	offerActionForSeeker(body?: any): Observable<any> {
		return this.http
			.put(apiPaths.admin.talentAcquisition.offerActionForSeeker.replace('{id}', body.offerId), body)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * get list of shared offers
	 * @return Observable
	 */
	sharedOffersList(options: any = {}): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.talentAcquisition.sharedOffersList}?sort=createdAt:-1&page=${options.page || ''}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * check if the user can add his signature to the offer
	 * @return Observable
	 */
	requiredApproveOfferFields(params: { offerId: string; query?: string }): Observable<any> {
		return this.http.get(
			`${apiPaths.admin.talentAcquisition.requiredApproveOfferFields.replace('{id}', params.offerId)}?${
				params.query
			}`,
		);
	}
}
