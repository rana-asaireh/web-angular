import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Approver, ApproversData, HiringOfferModel } from '@shared/models/hiring-offer.model';

@Injectable({
	providedIn: 'root',
})
export class ApplicationDetailService {
	constructor(private http: HttpClient) {}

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
	getApplicationOffersHistory(applicationId: string, active: boolean = true): Observable<any> {
		return this.http
			.get(
				apiPaths.admin.talentAcquisition.getApplicationOffersHistory.replace('{id}', applicationId) +
					'?active=' +
					active,
			)
			.pipe(
				map((data: any) => {
					/*
					 * approved = 3 => waiting [approver , jobseeker] still not required from them to approve
					 * approved = 2 => pending should do action [accept, reject]
					 * approved = 1 => accepted
					 * approved = 0 => rejected
					 * */

					// till the backend fix this , need to get approved value from approver and add it to matched Approver
					data.forEach((offer: HiringOfferModel) => {
						offer.Approvers.map((approverToformat: ApproversData) => {
							const matchedApprover = offer.approvers.find((approver: Approver) => {
								return approver.approver === approverToformat._id;
							});

							if (matchedApprover) {
								approverToformat.approved = matchedApprover.approved;
								approverToformat.reason = matchedApprover.reason;
							}
						});

						offer.Approvers = offer.Approvers.reverse();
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
	 * generate salary scale
	 * @return Observable
	 */
	generateSalaryScale(scaleRangeParam: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.offerSettings.generateSalaryRange}${scaleRangeParam}`).pipe(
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
	 * get offer approvers list
	 * @return Observable
	 */
	getOfferAprroversList(applicationId: string): Observable<any> {
		return this.http.get(apiPaths.admin.talentAcquisition.listOfOfferApprovers.replace('{id}', applicationId)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * share offer with approvers
	 * @return Observable
	 */
	shareOfferWithApprovers(applicationId: string): Observable<any> {
		return this.http
			.put(apiPaths.admin.talentAcquisition.shareOfferWithApprovers.replace('{id}', applicationId), {})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * do action on offer from recruiter side
	 * @return Observable
	 */
	offerActionForApprovers(body: any): Observable<any> {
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
	offerActionForSeeker(body: any): Observable<any> {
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
	sharedOffersList(): Observable<any> {
		return this.http.get(apiPaths.admin.talentAcquisition.sharedOffersList).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
