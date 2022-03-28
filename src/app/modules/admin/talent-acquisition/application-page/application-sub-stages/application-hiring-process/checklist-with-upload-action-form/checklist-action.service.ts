import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';
import { map } from 'rxjs/operators';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { CHECKLIST_STATUS_CODE } from '@shared/constants';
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

	checkIfCheckListWithUploadStageReady1(checklistValues: ChecklistResponse[] | undefined): boolean {
		let isAllCheckListItemReady = true;
		if (checklistValues) {
			checklistValues.forEach(checklist => {
				if (checklist.actions) {
					if (checklist.actions[0].input_definition?.answer !== undefined) {
						if (checklist.actions[0].response?.status !== CHECKLIST_STATUS_CODE.ACCEPTED) {
							isAllCheckListItemReady = false;
						}
					} else {
						isAllCheckListItemReady = false;
					}
				}
			});
		}
		return isAllCheckListItemReady;
	}
	checkIfCheckListWithUploadStageReady(checklistValues: ChecklistResponse[] | undefined): boolean | undefined {
		const result = checklistValues?.every(this.checkAllCheckListWithUploadReady);
		return result;
	}
	checkAllCheckListWithUploadReady = (checklist: ChecklistResponse) => {
		return (
			!checklist.actions ||
			((checklist.actions[0]?.input_definition?.answer !== undefined ||
				checklist.actions[0]?.file ||
				checklist.actions[0]?.input_definition.dynamic_document) &&
				(checklist.checklist.can_confirm.length
					? checklist.actions[0].response?.status === CHECKLIST_STATUS_CODE.ACCEPTED ||
					  checklist.actions[0].response?.status === CHECKLIST_STATUS_CODE.CONFIRMED
					: true))
		);
	};
}
