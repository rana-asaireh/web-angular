import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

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
		return this.http.get(apiPaths.admin.offerSettings.getScaleUnits).pipe(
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
	getApplicationOffers(applicationId: string): Observable<any> {
		return this.http.get(apiPaths.admin.talentAcquisition.getApplicationOffers.replace('{id}', applicationId)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * share offer letter with approvals
	 * @return Observable
	 */
	shareOfferLetterWithApprovals(offerId: string): Observable<any> {
		return this.http.put(apiPaths.admin.talentAcquisition.shareOfferLetter.replace('{id}', offerId), {}).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
