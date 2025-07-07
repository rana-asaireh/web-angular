import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { OfferLetterContent } from '@shared/models/offer-letter';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { OFFER_LETTER_TYPES } from '@shared/constants/offer-letter';

@Injectable({
	providedIn: 'root',
})
export class OfferLetterService {
	offerLetterTypeRolePermissions = {
		[OFFER_LETTER_TYPES.ROUTING_DOCS]: {
			canCreate: ADMIN_ROLES.ROUTING_DOC_CREATE,
			canUpdate: ADMIN_ROLES.ROUTING_DOC_UPDATE,
			canDelete: ADMIN_ROLES.ROUTING_DOC_DELETE,
		},
		[OFFER_LETTER_TYPES.OFFER_LETTER]: {
			canCreate: ADMIN_ROLES.OFFER_LETTER_CREATE,
			canUpdate: ADMIN_ROLES.OFFER_LETTER_UPDATE,
			canDelete: ADMIN_ROLES.OFFER_LETTER_DELETE,
		},
	};

	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	/**
	 * get offer letters list
	 * @return Observable
	 */
	getAll(filter: {} = {}): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.getAll, { params: filter }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getOfferContent(data: { id: string }): Observable<OfferLetterContent> {
		return this.http.get<OfferLetterContent>(
			apiPaths.admin.talentAcquisition.getOfferContent.replace('{id}', data.id),
		);
	}

	/**
	 * get variables list
	 * @return Observable
	 */
	getVariables(type: number): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.getVariables, { params: { type } }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get offer letter item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.getItem.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * create new offer letter
	 * @return Observable
	 */
	create(orgStructureFormData: any): Observable<any> {
		return this.http.post(apiPaths.admin.offerSettings.create, orgStructureFormData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update offer letter
	 * @return Observable
	 */
	update(evaluationFormData: any, id: string | null): Observable<any> {
		return this.http
			.put(apiPaths.admin.offerSettings.update.replace('{id}', id as string), evaluationFormData)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * delete offer letter
	 * @return Observable
	 */
	delete(id: string, restored: boolean = false): Observable<any> {
		return this.http
			.delete(`${apiPaths.admin.offerSettings.delete.replace('{id}', id as string)}?_restore=${restored}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	replaceOfferLetterVariables(offerLetterContent: string): string {
		return [
			'${Candidate_Joining_Date}',
			'${Long_Candidate_Joining_Date}',
			'${Candidate_Signature}',
			'${candidate_signed_date}',
			'${Final_Approver_Signature}',
			'${Initial_Signature}',
			'${Approver[0-9]+_Signature}',
			'${Final_Approver_Name}',
			'${Offer_Date_Shared}',
			'${Offer_Date_Approved}',
			'${Approver_Details}',
			'${Short_Candidate_Joining_Date}',
			'${Short_Offer_Date_Approved}',
			'${Short_Expiry_Date}',
		].reduce(
			(content, varibale) => replaceAllTemplateVariablesOccurrences(content, varibale, ''),
			offerLetterContent,
		);
	}

	getOfferLetterRolePermissions({
		offerType,
	}: {
		offerType: string;
	}): { canCreate: boolean; canUpdate: boolean; canDelete: boolean } {
		const permissions = this.offerLetterTypeRolePermissions[offerType];
		return {
			canCreate: this.currentUserService.hasPermission(permissions.canCreate),
			canUpdate: this.currentUserService.hasPermission(permissions.canUpdate),
			canDelete: this.currentUserService.hasPermission(permissions.canDelete),
		};
	}
}
