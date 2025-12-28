import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { InterviewGETModel, Interviewer } from '@shared/models/interview.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';

@Injectable({
	providedIn: 'root',
})
export class EvaluationFormService {
	constructor(
		private http: HttpClient,
		private ngbModal: NgbModal,
		private translateService: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	// get all list
	getAll(filter: {}): Observable<any> {
		return this.http.get(`${apiPaths.admin.evaluationForm.getAll}`, { params: filter });
	}

	/**
	 * get evaluation form item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<any> {
		return this.http.get(apiPaths.admin.evaluationForm.getItem.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * create new evaluation form
	 * @return Observable
	 */
	create(evaluationFormData: any): Observable<any> {
		return this.http.post(apiPaths.admin.evaluationForm.create, evaluationFormData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update evaluation form
	 * @return Observable
	 */
	update(evaluationFormData: any, id: string | null): Observable<any> {
		return this.http
			.put(apiPaths.admin.evaluationForm.update.replace('{id}', id as string), evaluationFormData)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	delete(id: string, isDeleted: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.evaluationForm.delete.replace('{id}', id as string)}?_restore=${isDeleted}`,
		);
	}

	refillEvaluationForms({
		interviewId,
		interviewers,
		refill_reason,
	}: {
		interviewId: string;
		interviewers: string[];
		refill_reason: string;
	}): Observable<InterviewGETModel> {
		return this.http.post<InterviewGETModel>(
			apiPaths.admin.talentAcquisition.refillEvaluations.replace('{interview_id}', interviewId),
			{
				interviewer_id: interviewers,
				refill_reason,
			},
		);
	}

	openRefillEvaluationFormModal(interviewers: Interviewer[]): NgbModalRef {
		const modalReference = this.ngbModal.open(ModalComponent, { centered: true });
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.refill');
		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.you_want_to_refill_evaluation_form',
		);
		modalReference.componentInstance.inputs = [
			{
				key: 'interviewers',
				label: 'talent_acquisition.interviewers',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: interviewers
					.filter(interviewer => !interviewer?.listener)
					.map(interviewer => {
						return {
							_id: interviewer?._id,
							option: this.talentAcquisitionService.getInterviewerLabel({ interviewer }),
						};
					}),
				validations: { exists: true },
				config: { multiple: true },
			},
			{
				key: 'refill_reason',
				label: 'talent_acquisition.reason_v2',
				type: INPUT_BUILDER_TYPES.FREE_TEXT,
				options: [],
				validations: {
					min: 10,
					exists: true,
				},
				config: {
					rows: 4,
					autoResize: true,
					maxRows: 20,
				},
			},
		];
		return modalReference;
	}
}
