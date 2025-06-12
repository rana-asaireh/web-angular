import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';
import { map } from 'rxjs/operators';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { Applicant } from '@shared/models/applicant';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { VISA_MANAGEMENT, VISA_STATUSES_KEYS } from '@shared/constants/inputs';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ChecklistModalComponent } from './checklist-item/checklist-modal/checklist-modal.component';
import { ChecklistWithUploadModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-modal/checklist-with-upload-action-modal.component';
@Injectable({
	providedIn: 'root',
})
export class ChecklistActionService {
	constructor(private http: HttpClient, private modalService: NgbModal) {}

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
	checkAllCheckListWithUploadReady = (checklist: ChecklistResponse) => {
		return (
			!checklist.actions?.length ||
			((checklist.actions[0]?.input_definition?.answer !== undefined ||
				checklist.actions[0]?.file ||
				checklist.actions[0]?.input_definition.dynamic_document) &&
				(checklist.actions[0].response?.status === CHECKLIST_STATUS_CODE.ACCEPTED ||
					checklist.actions[0].response?.status === CHECKLIST_STATUS_CODE.CONFIRMED ||
					!checklist.checklist.can_confirm?.length))
		);
	};

	openChecklistApprovalModal({
		isAccept,
		checklistItem,
	}: {
		isAccept: boolean;
		checklistItem: CheckListItem;
	}): NgbModalRef {
		const modal = this.modalService.open(ChecklistModalComponent, { centered: true });
		modal.componentInstance.isAccept = isAccept;
		modal.componentInstance.checklistItem = checklistItem;
		return modal;
	}

	openChecklistActionModal({
		currentStage,
		applicantData,
		onActionPerformed,
	}: {
		currentStage?: Stage;
		applicantData: Applicant;
		onActionPerformed?: () => void;
	}): void {
		const modal = this.modalService.open(ChecklistWithUploadModalComponent, {
			centered: true,
			size: 'lg',
		});
		modal.componentInstance.currentStage = currentStage;
		modal.componentInstance.application = applicantData;
		modal.componentInstance.jobPost = applicantData.job_post;
		modal.componentInstance.actionPerformed.subscribe(() => {
			if (onActionPerformed) {
				onActionPerformed();
			}
		});
		modal.result.then(
			_ => {},
			() => {},
		);
	}
}
