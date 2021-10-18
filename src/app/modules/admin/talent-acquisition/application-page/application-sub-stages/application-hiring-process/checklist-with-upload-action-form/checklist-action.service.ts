import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CheckListItem } from '@shared/models/stages.model';
import { User } from '@shared/models/user.model';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class ChecklistActionService {
	constructor(private http: HttpClient) {}

	/**
	 * get application stage checklist items values
	 * @param applicationId string | job application id
	 * @param stageId string | stage id
	 * @return Observable
	 */
	getChecklistValues(applicationId: string, stageId: string): Observable<any> {
		return this.http.get(
			apiPaths.admin.talentAcquisition.getChecklistItems
				.replace('{application_id}', applicationId)
				.replace('{stage_id}', stageId),
		);
	}

	/**
	 * update checklist item value
	 * @param applicationId string | job application id
	 * @param params object | stage_id, category_id, checklist_id and file/checked value
	 * @return Observable
	 */
	updateChecklistItemValue(applicationId: string, params: any): Observable<any> {
		return this.http.put(
			apiPaths.admin.talentAcquisition.updateChecklistItem.replace('{id}', applicationId),
			params,
		);
	}

	/**
	 * approve/reject checklist document
	 * @param applicationId string | job application id
	 * @param params object | stage_id, category_id, checklist_id and file/checked value
	 * @return Observable
	 */
	checklistDocumentApproval(applicationId: string, params: any): Observable<any> {
		return this.http.put(
			apiPaths.admin.talentAcquisition.checklistItemApproval.replace('{id}', applicationId),
			params,
		);
	}

	isCheckListItemVisibleForUser(checkListItem: CheckListItem, user: User): boolean {
		const userNationality = user?.nationality;
		if (userNationality) {
			const matchedNationality = checkListItem?.candidate_nationalities?.find(
				(nationality: any) => nationality._id === userNationality,
			);
			const matchedCountryOfResidence = checkListItem?.countries_of_residence?.find(
				(countryOfResidence: any) => countryOfResidence._id === (user as any)?.current_country_of_residence,
			);
			return (
				((checkListItem.exclude_candidate_nationalities && !matchedNationality) ||
					(!checkListItem.exclude_candidate_nationalities && !!matchedNationality) ||
					!checkListItem?.candidate_nationalities?.length) &&
				((checkListItem.exclude_countries_of_residence && !matchedCountryOfResidence) ||
					(!checkListItem.exclude_countries_of_residence && !!matchedCountryOfResidence) ||
					!checkListItem?.countries_of_residence?.length)
			);
		}
		// if no nationality, then show him all items 🤔
		return true;
	}

	getSuitableVisas(jobSeekerId: string, jobPostId: string): Observable<VisaManagementItemGetModel[]> {
		return this.http
			.get(
				apiPaths.admin.talentAcquisition.suitableVisa
					.replace('{jobSeekerId}', jobSeekerId)
					.replace('{jobPostId}', jobPostId),
			)
			.pipe(
				map((data: any) => {
					return data as VisaManagementItemGetModel[];
				}),
			);
	}

	/**
	 * set visa status to used
	 * @param visaId string | visa id
	 * @param applicationId string | job application id
	 * @returns Observable
	 */
	useVisa(visaId: string, applicationId: string): Observable<any> {
		return this.http
			.put(apiPaths.admin.talentAcquisition.useVisa.replace('{id}', visaId), { job_application: applicationId })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
