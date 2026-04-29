import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';
import { map } from 'rxjs/operators';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { Applicant } from '@shared/models/applicant';
import { CheckListItem } from '@shared/models/stages.model';
import { REFERENCE_CHECK, VISA_MANAGEMENT, VISA_STATUSES_KEYS } from '@shared/constants/inputs';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
@Injectable({
	providedIn: 'root',
})
export class ChecklistActionService {
	constructor(private http: HttpClient) {}

	/**
	 * get application stage checklist items values
	 * @param applicationId string | job application id
	 * @param stageId string | stage id
	 * @param status
	 * @return Observable
	 */
	getChecklistValues(applicationId: string, stageId: string, status?: string): Observable<any> {
		return this.http.get(
			apiPaths.admin.talentAcquisition.getChecklistItems
				.replace('{application_id}', applicationId)
				.replace('{stage_id}', stageId),
			{
				params: {
					...(status && { status }),
				},
			},
		);
	}
	getAllChecklistValuesCompleted({
		applicationId,
		status,
	}: {
		applicationId: string;
		status?: string;
	}): Observable<any> {
		return this.http.get(
			apiPaths.admin.talentAcquisition.getAllChecklistItemsCompleted.replace('{application_id}', applicationId),
			{
				params: {
					...(status && { status }),
				},
			},
		);
	}

	rejectedItemEmail(data: any): Observable<any> {
		return this.http.put(apiPaths.admin.talentAcquisition.rejectedItemEmail, data);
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

	isVisaNeeded(application: Applicant, item: CheckListItem): boolean {
		const isVisaDropdown = item.input_definition?.type === VISA_MANAGEMENT;
		const needsVisa =
			isVisaDropdown &&
			// if jobseeker current country of residence is not same as job location
			(application.jobseeker.current_country_of_residence?._id !==
				application.job_post.extra_details.job_country._id ||
				// if jobseeker current country of residence is same as job location and visa is not transferable
				(application.jobseeker.current_country_of_residence?._id ===
					application.job_post.extra_details.job_country._id &&
					(application.jobseeker.visa_status as any)?.key !==
						VISA_STATUSES_KEYS.RESIDENT_VISA_TRANSFERABLE)) &&
			// if jobseeker nationality is not same as job location
			application.jobseeker.nationality?._id !== application.job_post.extra_details.job_country._id;

		return isVisaDropdown && needsVisa;
	}

	checkIfCheckListWithUploadStageReady(checklistValues: ChecklistResponse[] | undefined): boolean | undefined {
		return checklistValues?.every(this.checkAllCheckListWithUploadReady);
	}

	//TODO : need an business discussion and validation for multi incharge users and composite fields
	checkAllCheckListWithUploadReady = (checklist: ChecklistResponse) => {
		const { actions, checklist: currentChecklist } = checklist || {};

		return (
			!checklist.actions?.length ||
			((actions?.[0]?.input_definition?.answer !== undefined ||
				actions?.[0]?.file ||
				actions?.[0]?.input_definition?.dynamic_document ||
				actions?.[0]?.reference_check?.length) &&
				(actions?.[0]?.response?.status === CHECKLIST_STATUS_CODE.ACCEPTED ||
					actions?.[0]?.response?.status === CHECKLIST_STATUS_CODE.CONFIRMED ||
					!currentChecklist?.can_confirm?.length))
		);
	};

	checkIfRequiredChecklistItemIsReady({ checklistValue }: { checklistValue: ChecklistResponse }): boolean {
		switch (checklistValue?.actions?.[0]?.input_definition?.type) {
			case REFERENCE_CHECK:
				return this.isReferenceCheckItemReady({ checklistValue });
			default:
				return !!(checklistValue?.actions?.[0]?.input_definition?.answer || checklistValue?.actions?.[0]?.file);
		}
	}

	isReferenceCheckItemReady({ checklistValue }: { checklistValue: ChecklistResponse }): boolean {
		return !!checklistValue?.actions?.[0]?.reference_check?.every(({ reference_submitted }) => reference_submitted);
	}
}
