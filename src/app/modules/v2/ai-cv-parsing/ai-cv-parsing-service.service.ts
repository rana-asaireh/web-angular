import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { DOC_EXTENSIONS, INPUT_BUILDER_TYPES, PDF_EXTENSIONS } from '@shared/constants/inputs';
import { ApiResponse } from '@shared/models/api-response';
import { QueueCvPopulatingMessageContent } from '@shared/models/socket.model';
import { BehaviorSubject, filter, map, Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class AiCvParsingService {
	uploadedCvFileKey = '';
	populatingCVMessageContentQueueSubject$ = new BehaviorSubject<{ [key in string]: QueueCvPopulatingMessageContent }>(
		{},
	);

	constructor(private modalService: NgbModal, private http: HttpClient) {}

	setPopulatingCVMessageContentQueue({
		populatingCVMessageContent,
	}: {
		populatingCVMessageContent: QueueCvPopulatingMessageContent;
	}): void {
		this.populatingCVMessageContentQueueSubject$.next({
			...this.populatingCVMessageContentQueueSubject$.getValue(),
			[populatingCVMessageContent.cv_trace_id]: populatingCVMessageContent,
		});
	}

	getPopulatingCVMessageContentQueueSubjectByCvTraceId({
		cvTraceId,
	}: {
		cvTraceId: string;
	}): Observable<QueueCvPopulatingMessageContent> {
		return this.populatingCVMessageContentQueueSubject$.pipe(
			filter(populatingCVMessageContentQueue => !!populatingCVMessageContentQueue[cvTraceId]),
			map(populatingCVMessageContentQueue => populatingCVMessageContentQueue[cvTraceId]),
		);
	}

	generateUploadCvModalInputSchema({
		modalReference,
		validations = { exists: true },
	}: {
		modalReference: NgbModalRef;
		validations?: boolean | { exists?: boolean };
	}): void {
		const setIsLoading = ({ value }: { value: boolean }) => {
			modalReference.componentInstance.isLoading = value;
		};

		const uploadFailed = () => {
			setIsLoading({ value: false });
		};

		const fileUploaded = ({ fileKey }: { fileKey: string }) => {
			this.uploadedCvFileKey = fileKey;
			setIsLoading({ value: false });
		};

		const uploadStarted = () => {
			this.uploadedCvFileKey = '';
			setIsLoading({ value: true });
		};

		modalReference.componentInstance.inputs = [
			{
				type: INPUT_BUILDER_TYPES.UPLOAD,
				key: 'cv',
				label: 'job_seeker.cv_new',
				config: {
					hideTopLabel: true,
					icon: 'ri-file-pdf-line',
					accept: '.pdf,.doc,.docx',
					extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
					uploadStarted,
					fileUploaded,
					uploadFailed,
				},
				validations,
			},
		];
	}

	openAiUploadCvModal({ isFromJobseekerSide }: { isFromJobseekerSide: boolean }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = isFromJobseekerSide
			? 'job_seeker.upload_your_cv'
			: 'job_seeker.upload_cv_for_parsing';
		modalReference.componentInstance.hint = 'job_seeker.upload_your_cv_message';
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.submitLabel = 'others.upload';
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		this.generateUploadCvModalInputSchema({ modalReference });
		return modalReference;
	}

	submitPopulateCv({
		fileKey,
		jobPostId,
		jobseekerId,
	}: {
		fileKey: string;
		jobPostId?: string;
		jobseekerId?: string;
	}): Observable<ApiResponse> {
		return this.http.post<ApiResponse>(apiPaths.jobSeeker.populateCv, {
			cv_trace_id: fileKey,
			file_key: fileKey,
			...(jobPostId && { job_post: jobPostId }),
			...(jobseekerId && { jobseeker_id: jobseekerId }),
		});
	}

	openCancelPopulatingCvModal({ body }: { body: string }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = 'job_seeker.cancel_cv_parsing';
		modalReference.componentInstance.body = body;
		modalReference.componentInstance.confirmationType = 'submit';
		return modalReference;
	}

	cancelPopulatingCv(): Observable<ApiResponse> {
		return this.http.delete<ApiResponse>(apiPaths.jobSeeker.cancelPopulatingCv, {
			body: {
				cv_trace_id: this.uploadedCvFileKey,
			},
		});
	}
}
