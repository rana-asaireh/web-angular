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
import { ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';
import { TranslateService } from '@ngx-translate/core';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { DEFAULT_DATE_FORMAT } from '@shared/constants/general';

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

	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
	) {}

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
			'${Candidate_Signed_Date}',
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

	generateReferenceCheckVariables({
		referenceCheckList,
	}: {
		referenceCheckList: ReferenceCheckEasyApprovalDetails[];
	}): { name: string | RegExp; value: string }[] {
		const localizedDatePipe = new LocalizedDatePipe(this.translateService);
		const variables: {
			name: string | RegExp;
			value: string;
		}[] = [];
		const baseVariable = 'Reference_Details';
		const tableHeader = `<table><thead><tr><td>${this.translateService.instant(
			'talent_acquisition.reference_name',
		)}</td><td>${this.translateService.instant(
			'talent_acquisition.job_title',
		)}</td><td>${this.translateService.instant(
			'talent_acquisition.contact_date',
		)}</td><td>${this.translateService.instant('talent_acquisition.employer')}</td></tr></thead><tbody>`;
		let baseValue = tableHeader;
		referenceCheckList.forEach((reference, index: number) => {
			const referenceRow = this.generateReferenceRow({ reference, localizedDatePipe });
			variables.push({
				name: '${' + baseVariable + '_' + index + '}',
				value: `${tableHeader}${referenceRow}</tbody></table>`,
			});

			baseValue += referenceRow;
		});

		baseValue += '</tbody></table>';
		variables.push({
			name: '${' + baseVariable + '}',
			value: baseValue,
		});

		variables.push({
			name: /\$\{Reference_Details_[0-9]+\}/g,
			value: '',
		});
		return variables;
	}

	generateReferenceRow({
		reference,
		localizedDatePipe,
	}: {
		reference: ReferenceCheckEasyApprovalDetails;
		localizedDatePipe: LocalizedDatePipe;
	}): string {
		const { reference_name, reference_job_title, reference_submission_date, reference_company_name } = reference;
		return `<tr><td>${reference_name}</td><td>${reference_job_title}</td><td>${localizedDatePipe.transform(
			reference_submission_date,
			DEFAULT_DATE_FORMAT,
		)}</td><td>${reference_company_name}</td></tr>`;
	}
}
