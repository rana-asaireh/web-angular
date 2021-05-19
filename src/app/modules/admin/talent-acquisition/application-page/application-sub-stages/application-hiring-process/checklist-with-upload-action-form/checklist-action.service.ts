import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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
}
