import { ElasticResponse } from '@shared/models/elastic.model';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import {
	ApplicantsWeightedForm,
	BULK_SHORTLIST_PAGES_TYPE,
	BulkBodyModel,
	InterviewSlot,
	InterviewSlots,
	JobSeeker,
	sharedApplicant,
	UploadCandidateCVForJobResponse,
} from '@shared/models/applicant';
import { Applicant, ApplicantDocument, Applicants } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { SharedApplicationsList } from '@shared/models/shared-application.model';
import { Evaluation } from '@shared/models/evaluation.model';
import {
	BulkFeedbackFileUploadCandidatesEmailListCheck,
	BulkFeedbackUploadTemplate,
	Stage,
	WeightedFormAutoCalculatedFields,
	WeightedFormField,
	WeightedFormItemPayload,
} from '@shared/models/stages.model';
import { SuggestedCandidates } from '@shared/models/suggested-candidates.model';
import { UsedRanks } from '@shared/models/used-rank.model';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { upperCase } from '@shared/utilities/string';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { JobCity } from '@shared/models/agency-shared-jobs.model';
import { DownloadProcessLogs, ProcessLog } from '@shared/models/process-logs.model';
import { Comment } from '@shared/models/team-feeds.model';
import {
	InterviewGETModel,
	InterviewGETModelPaginated,
	Interviewer,
	InterviewerPayload,
	InterviewerSuggestedDate,
	InterviewerSuggestedDatesItem,
	interviewerSuggestedDatesList,
} from '@shared/models/interview.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { ALL_OPTIONS_ID, MODAL_TYPE } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { UpdateNominatedCandidate } from '@shared/models/nominated-candidate.model';
import { isNotNullable } from '@shared/utilities/object';
import { ApplicantHistory } from '@shared/models/applicant-history';
import { ApplicationTeamFeedsModalComponent } from '../application-page/application-sub-stages/application-team-feeds-modal/application-team-feeds-modal.component';
import { Tag } from '@shared/models/tag.model';
import { ExportableFieldsType, JobPostGETModel } from '@shared/models/job-post.model';
import { ApiResponse } from '@shared/models/api-response';
import { RatingPayload } from '@shared/models/ratings.model';
import { ApplicationDocumentsModalComponent } from '../application-page/application-sub-stages/application-documents/application-documents-modal.component';
import { CourseApplicationDocumentsModalComponent } from '../application-page/application-sub-stages/course-application-documents/course-application-documents.component';
import { InviteCandidateToJobModalComponent } from '@v2/applicant-v2/applicant-actions/components/action-modals/invite-candidate-to-job-modal/invite-candidate-to-job-modal.component';
import { ApplyToJobModalComponent } from '@v2/applicant-v2/applicant-actions/components/action-modals/apply-to-job-modal/apply-to-job-modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { CandidateData } from '@shared/models/agency.model';
import { SortingCriteriaViewModalComponent } from '../../sorting-criteria/sorting-criteria-view-modal/sorting-criteria-view-modal.component';
import { SortingCriteriaModel } from '@shared/models/sorting-criteria.model';
import { DynamicInput, SelectedDates } from '@shared/models/dynamic-input.model';
import { CHECKLIST_FILE_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { generateDateObject } from '@shared/utilities/dates';
import { BulkCvDownloadPayload, JobPost } from '@shared/models/job-post-item.model';
import { ExtraFieldsService } from '@modules/v2/extra-fields-v2/services/extra-fields.service';
import { getInterviewPayloadSlots } from '@shared/utilities/interview-utils';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { ReferenceFeedback, ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { EditApproversModalComponent } from '@modules/v2/applicant-v2/applicant-actions/components/action-modals/edit-approvers-modal/edit-approvers-modal.component';
import { EditApprovalsModalResultData } from '@modules/v2/applicant-v2/applicant-actions/components/action-modals/edit-approvers-modal/edit-approvers-modal.model';
import { UserGroup } from '@shared/models/user.model';
import { Params } from '@angular/router';
import { INTERVIEW_GROUP_TYPE } from '@shared/constants/interviews';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { StepModel } from '@shared/models/org-structure';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';
import { APPLICATION_TYPES, POST_TYPES } from '@shared/constants/application';

@Injectable({
	providedIn: 'root',
})
export class TalentAcquisitionService {
	private stageToViewObservable = new BehaviorSubject<any>({});
	stageToViewObservable$ = this.stageToViewObservable.asObservable();
	allFiltersAggregations: Filters | null = null;
	optionsList: any[] = [];
	currentUserId = '';
	websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	isApplicationTypeFilterVisible = false;
	lanuage = '';
	propagatestageToViewObservable(stageToView: Stage): void {
		this.stageToViewObservable.next(stageToView);
	}

	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private processFilterService: ProcessFiltersService,
		private modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private extraFieldsService: ExtraFieldsService,
		private getFieldTranslation: getFieldTranslationPipe,
		private fullNamePipe: FullNamePipe,
		private inputsGenertaorService: InputsGeneratorService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.currentUserId = this.currentUserService?.getUserData()?.user?._id;
		this.lanuage = this.currentUserService?.getCurrentLanguage();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		const screenVisibility = this.websiteSettingsService.getWebsiteSettings().screen_visibility;
		this.isApplicationTypeFilterVisible =
			screenVisibility[SCREEN_KEYS.JOB_SCREEN] && screenVisibility[SCREEN_KEYS.COURSES];
	}

	/**
	 * get applicants list
	 * @return Observable
	 */
	getApplicantsList(params: any = {}): Observable<ElasticResponse> {
		// will use allFiltersAggregations as a caching ref to avoid backend recalculate it all times
		if (Object.keys(this.processFilterService.getAllAggregations()).length) {
			this.allFiltersAggregations = this.processFilterService.getAllAggregations();
		}
		return this.http
			.get(apiPaths.admin.talentAcquisition.applicantsList, {
				params: {
					...params,
					page_load: (!this.allFiltersAggregations || params?.page_load) + '',
				},
			})
			.pipe(
				map((data: any) => {
					return data as ElasticResponse;
				}),
			);
	}

	getApplicantsWeightedFormsScores(params: Params = {}): Observable<ApplicantsWeightedForm> {
		return this.http.get<ApplicantsWeightedForm>(
			apiPaths.admin.talentAcquisition.applicantsWeightedFormsScores.replace('{id}', params.job_post),
			{
				params,
			},
		);
	}

	/**
	 * move candidate to shortlist
	 * @return Observable
	 */
	moveCandidateToShortList(applicationId: string): Observable<Applicants> {
		return this.http
			.put(`${apiPaths.admin.talentAcquisition.shortlistCandidate.replace('{id}', applicationId)}`, {})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * reject candidate
	 * @return Observable
	 */
	rejectCandidate(
		applicationId: string,
		reason: {
			reason?: string;
			caused_by: string;
			rejection_reason: string;
			notify_candidate: boolean;
			share_rejection_reason?: boolean;
		},
	): Observable<Applicants> {
		return this.http
			.put(`${apiPaths.admin.talentAcquisition.rejectCandidate.replace('{id}', applicationId)}`, reason)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * cancel interview
	 * @return Observable
	 */
	cancelInterview({ applicationId }: { applicationId: string }): Observable<InterviewGETModel> {
		return this.http
			.put<InterviewGETModel>(apiPaths.admin.talentAcquisition.cancelInterview.replace('{id}', applicationId), {})
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	/**
	 * update tags
	 * @return Observable
	 */
	submitTags(jobApplicationId: string, tagsList: any): Observable<Tag[]> {
		return this.http
			.put(`${apiPaths.jobSeeker.submitTags}`, { job_application: jobApplicationId, tags: tagsList })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * rate candidate
	 * @return Observable
	 */
	rateCandidate(jobSeekerId: string, ratingData: RatingPayload): Observable<JobSeeker> {
		return this.http
			.put<JobSeeker>(
				`${apiPaths.admin.talentAcquisition.rateCandidate.replace('{id}', jobSeekerId)}`,
				ratingData,
			)
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	onHoldApplicationAction({
		applicationId,
		isOnHold,
		reason,
	}: {
		applicationId: string;
		isOnHold: boolean;
		reason?: string;
	}): Observable<{}> {
		return this.http.put(`${apiPaths.admin.talentAcquisition.onHoldAction.replace('{id}', applicationId)}`, {
			active: isOnHold,
			reason,
		});
	}

	/**
	 * blacklist Candidate Action candidate
	 * @return Observable
	 */

	blacklistCandidateAction({
		jobSeekerId,
		isBlacklist,
	}: {
		jobSeekerId: string;
		isBlacklist: boolean;
	}): Observable<JobSeeker> {
		return this.http
			.put<JobSeeker>(`${apiPaths.jobSeeker.blacklist.replace('{id}', jobSeekerId)}`, {
				blacklisted: isBlacklist,
			})
			.pipe(
				map((data: JobSeeker) => {
					return data;
				}),
			);
	}

	/**
	 * share to hiring manager
	 * @return Observable
	 */
	shareToHiringManager(applicationId: string): Observable<Applicants> {
		return this.http
			.put(`${apiPaths.admin.talentAcquisition.shareToHiringManager.replace('{id}', applicationId)}`, {})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * shotlist the candidate to another job
	 * @return Observable
	 */
	shortToJob(applicationId: string, selectedJob: string): Observable<Applicants> {
		return this.http
			.put(`${apiPaths.admin.talentAcquisition.shortCandidateToJob}`, {
				job_application: applicationId,
				job_post: selectedJob,
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	// fill options list of drop down
	fillDropDownOption(listArray: any): any {
		this.optionsList = [];
		listArray.map((item: any, index: number) => {
			this.optionsList.push({
				id: index,
				key: item._id,
				value: item.job_seeker || item.name,
				translations: item.translations,
			});
		});

		return this.optionsList;
	}

	getFolders(options: any = {}, params?: { status: string; term: string }): Observable<any> {
		let foldersUrl = apiPaths.admin.talentAcquisition.foldersList
			.replace('{page}', options.page)
			.replace('{limit}', options.limit);
		if (isNotNullable(params?.status)) {
			foldersUrl = foldersUrl + '&status=' + params?.status;
		}
		if (isNotNullable(params?.term)) {
			foldersUrl = foldersUrl + '&name=' + params?.term;
		}
		return this.http.get(foldersUrl).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	createFolder(folder: { name: string }): Observable<any> {
		return this.http.post(apiPaths.admin.talentAcquisition.createFolder, folder).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteFolder(id: string, isRestore?: boolean): Observable<any> {
		return this.http
			.delete(
				apiPaths.admin.talentAcquisition.deleteFolder.replace('{id}', id).replace('{restore}', isRestore + ''),
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	updateFolder(id: string, name: string): Observable<any> {
		return this.http.put(apiPaths.admin.talentAcquisition.updateFolder.replace('{id}', id), { name }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	addJobseekerToFolder(folderId: string, jobseekers: string[]): Observable<any> {
		return this.http
			.put(apiPaths.admin.talentAcquisition.addToFolder.replace('{id}', folderId), { jobseekers })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	removeJobseekerFromFolder(folderId: string, jobseekers: string): Observable<any> {
		return this.http
			.delete(
				apiPaths.admin.talentAcquisition.removeFromFolder
					.replace('{id}', folderId)
					.replace('{jobseekerId}', jobseekers),
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	inviteCandidateToApplyJob(params: any): Observable<any> {
		return this.http
			.get(
				`${apiPaths.admin.talentAcquisition.inviteCandidateToApply
					.replace('{job_post_id}', params.job_post)
					.replace('{job_seeker_id}', params.job_seeker)}`,
				{},
			)
			.pipe(
				map((result: any) => {
					return result;
				}),
			);
	}

	submitBulkFeedback(params: any, bulkFeedbackData: any): Observable<any> {
		return this.http.put(apiPaths.admin.talentAcquisition.bulkFeedBack, bulkFeedbackData, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get all jobs [published & expired]
	 * @return Observable
	 */
	getJobsList(title: string): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.jobPost}?expired=${true}&title=${title}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get candidate history
	 * @return Observable
	 */
	getCandidateHistory(jobSeekerId: string): Observable<ApplicantHistory[]> {
		return this.http
			.get<ApplicantHistory[]>(
				`${apiPaths.admin.talentAcquisition.candidateHistory.replace('{id}', jobSeekerId)}`,
			)
			.pipe(
				map((data: ApplicantHistory[]) => {
					if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
						data.forEach((applicantHistory: ApplicantHistory) => {
							translateDropDownField(applicantHistory?.job_post?.extra_details?.job_country);
							applicantHistory?.job_post?.extra_details?.job_city?.forEach((jobCity: JobCity) => {
								translateDropDownField(jobCity);
							});
						});
					}
					return data;
				}),
			);
	}

	/**
	 * upload and register new candidate to job post
	 * @return Observable
	 */
	uploadCandidateCV(cvFormData: {
		jobseeker: CandidateData;
		job_post?: string;
	}): Observable<UploadCandidateCVForJobResponse> {
		return this.http
			.post<UploadCandidateCVForJobResponse>(`${apiPaths.admin.talentAcquisition.uploadCandidateCV}`, cvFormData)
			.pipe(
				map(data => {
					return data;
				}),
			);
	}
	/**
	 * upload and register new candidate to job post
	 * @return Observable
	 */
	uploadCandidateCvForCourse(cvFormData: {
		jobseeker: CandidateData;
		job_post?: string;
	}): Observable<UploadCandidateCVForJobResponse> {
		return this.http
			.post<UploadCandidateCVForJobResponse>(
				`${apiPaths.admin.talentAcquisition.uploadCandidateCVForCourse}`,
				cvFormData,
			)
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	/**
	 * upload and register new candidate to job post
	 * @return Observable
	 */
	uploadJobseekerCV(cvFormData: { jobseeker: CandidateData }): Observable<UploadCandidateCVForJobResponse> {
		return this.http
			.post<UploadCandidateCVForJobResponse>(`${apiPaths.admin.talentAcquisition.uploadJobseekerCV}`, cvFormData)
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	getApplicationById(id: string, params: { [key: string]: string | boolean }): Observable<Applicant> {
		return this.http.get(`${apiPaths.admin.talentAcquisition.getApplication.replace('{id}', id)}`, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getJobPostById({ id, agencyId }: { id: string; agencyId?: string }): Observable<JobPost> {
		return this.http
			.get<JobPost>(`${apiPaths.admin.jobPosting.getItem.replace('{job_post_id}', id)}`, {
				params: agencyId ? { agency: agencyId } : {},
			})
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	getCourseById({ id }: { id: string }): Observable<JobPost> {
		return this.http.get<JobPost>(`${apiPaths.admin.course.getItem.replace('{id}', id)}`, {}).pipe(
			map(data => {
				return data;
			}),
		);
	}

	updateJobNominee(jobPostId: string, nominateId: string, params: UpdateNominatedCandidate): Observable<any> {
		return this.http
			.put(
				apiPaths.admin.talentAcquisition.updateNominee
					.replace('{jobPostId}', jobPostId)
					.replace('{nominateId}', nominateId),
				params,
			)
			.pipe(
				map((res: any) => {
					return res;
				}),
			);
	}

	/**
	 * move candidate to interview
	 * @return Observable
	 */
	moveCandidateToInterview(applicationId: string, interview: any): Observable<Applicants> {
		return this.http
			.put(`${apiPaths.admin.talentAcquisition.moveToInterview.replace('{id}', applicationId)}`, interview)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * Bulk move candidate to interview
	 * @return Observable
	 */
	bulkMoveCandidateToInterview(body: {}, params: {}): Observable<InterviewSlot> {
		return this.http
			.post<InterviewSlot>(apiPaths.admin.talentAcquisition.interviewBulkAction, body, { params })
			.pipe(
				map((data: InterviewSlot) => {
					return data;
				}),
			);
	}

	/**
	 * accept an interview from time slots
	 * @return Observable
	 */
	bookAnInterview(body: {}, params: {}): Observable<InterviewSlot> {
		return this.http
			.put<InterviewSlot>(apiPaths.admin.talentAcquisition.bookInterview, body, { params })
			.pipe(
				map((data: InterviewSlot) => {
					return data;
				}),
			);
	}

	/**
	 * Bulk reject interview slots
	 * @return Observable
	 */
	rejectBulkInterview(body: {}, params: {}): Observable<InterviewSlot> {
		return this.http
			.put<InterviewSlot>(apiPaths.admin.talentAcquisition.rejectInterview, body, { params })
			.pipe(
				map((data: InterviewSlot) => {
					return data;
				}),
			);
	}

	/**
	 * list interview slots
	 * @return Observable
	 */
	listInterviewSlotsDetails(params: {}): Observable<InterviewSlots> {
		return this.http
			.get<InterviewSlots>(apiPaths.admin.talentAcquisition.interviewBulkAction, { params })
			.pipe(
				map((data: InterviewSlots) => {
					return data;
				}),
			);
	}

	/**
	 * list interview slots
	 * @return Observable
	 */
	findInterviewSlotsDetails(id: string, params: {}): Observable<InterviewSlots> {
		return this.http
			.get(apiPaths.admin.talentAcquisition.interviewSlotDetails.replace('{id}', id), { params })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getTeamFeeds(applicationId: string): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.talentAcquisition.teamFeeds.replace('{applicationId}', applicationId)}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
	/**
	 * move candidate to interview
	 * @return Observable
	 */
	inviteCandidate({
		job_application,
		interviewAdditionalInputs,
		selectedDates,
		formValue,
		selectedInterviewersObject,
	}: {
		job_application: string;
		interviewAdditionalInputs: DynamicInput[];
		selectedDates: SelectedDates;
		formValue: any;
		selectedInterviewersObject: (Interviewer | InterviewerSuggestedDatesItem)[];
	}): Observable<Applicants> {
		const payload = {
			job_application,
			type: formValue.interviewTimeType,
			interviewers: this.getInterviewersPayload({ formValue, selectedInterviewersObject }),
			approvers: formValue.approvers,
			slots: getInterviewPayloadSlots(formValue, selectedDates),
			additional_information: this.extraFieldsService.formatPayloadToApi(
				formValue.additional_information,
				interviewAdditionalInputs,
			),
		};
		return this.http.post(apiPaths.admin.talentAcquisition.interviews.replace('{id}', ''), payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getInterviewersPayload({
		formValue,
		selectedInterviewersObject,
	}: {
		formValue: {
			interviewers: string[];
			evaluationForms: { [key: string]: string };
			listener?: boolean;
		};
		selectedInterviewersObject: (Interviewer | InterviewerSuggestedDatesItem)[];
	}) {
		return (
			formValue?.interviewers?.map((interviewer: string, index: number) => {
				const selectedInterviewerObject = selectedInterviewersObject?.[index];
				const hasInterviewerGroup = 'interviewer_group' in selectedInterviewerObject;
				const hasAdmins = 'admins' in selectedInterviewerObject;

				const interviewerGroupValue = hasInterviewerGroup
					? selectedInterviewerObject.interviewer_group
					: hasAdmins
					? selectedInterviewerObject
					: undefined;

				const interviewerObject = interviewerGroupValue
					? {
							interviewer_group: {
								admins: interviewerGroupValue.admins?.map(({ _id }) => _id),
								_id: interviewerGroupValue._id,
								name: (interviewerGroupValue as UserGroup).name,
								require_all_interviewers_to_submit_evaluation:
									interviewerGroupValue.require_all_interviewers_to_submit_evaluation,
							},
					  }
					: { interviewer };
				return {
					...interviewerObject,
					evaluation_form: formValue?.evaluationForms?.[`evaluationForm${interviewer}`],
					listener: !!formValue?.evaluationForms?.[`listener${interviewer}`],
				};
			}) || []
		);
	}

	getApplicantProfile(id: string): Observable<Profile> {
		return this.http.get(`${apiPaths.admin.talentAcquisition.applicantProfile.replace('{id}', id)}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getApplicantData(id: string): Observable<Applicant> {
		return this.http
			.get<Applicant>(`${apiPaths.admin.talentAcquisition.getApplicantData.replace('{id}', id)}`)
			.pipe(
				map((data: Applicant) => {
					return data;
				}),
			);
	}

	moveToStage({
		applicantDataId,
		nextStageId,
		notifyCandidate,
		htmlProfile = '',
		check_list_items_approvers,
		cc_stakeholders = false,
		cc_stakeholders_emails,
		cc_stakeholders_roles,
		bcc_stakeholders = false,
		bcc_stakeholders_emails,
		bcc_stakeholders_roles,
		move_shared_applicant,
	}: {
		applicantDataId: string;
		nextStageId: string;
		notifyCandidate: boolean;
		htmlProfile: string;
		cc_stakeholders?: boolean;
		cc_stakeholders_emails?: string[];
		cc_stakeholders_roles?: string[];
		bcc_stakeholders?: boolean;
		bcc_stakeholders_emails?: string[];
		bcc_stakeholders_roles?: string[];
		move_shared_applicant?: boolean;
		check_list_items_approvers?: EditApprovalsModalResultData;
	}): Observable<{}> {
		const data = {
			stage: nextStageId,
			notifyCandidate,
			cc_stakeholders,
			bcc_stakeholders,
			check_list_items_approvers,
			...(cc_stakeholders && { cc_stakeholders_emails, cc_stakeholders_roles }),
			...(bcc_stakeholders && { bcc_stakeholders_emails, bcc_stakeholders_roles }),
			...(htmlProfile && { html_profile: htmlProfile }),
			move_shared_applicant,
		};
		return this.http.put(`${apiPaths.admin.talentAcquisition.moveToStage.replace('{id}', applicantDataId)}`, data);
	}

	backToStage(applicationId: string, stage: string): Observable<Applicant> {
		return this.http.put<Applicant>(
			`${apiPaths.admin.talentAcquisition.backToStage.replace('{id}', applicationId)}`,
			{ stage },
		);
	}

	// post a comment in team feeds
	postComment(applicationId: string, comment: string): Observable<any> {
		return this.http
			.post(apiPaths.admin.talentAcquisition.postAComment.replace('{applicationId}', applicationId), { comment })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getProcessLogs(id: string): Observable<ProcessLog[]> {
		const lang = (this.currentUserService.getCurrentLanguage() || 'EN').toUpperCase();
		return this.http.get<ProcessLog[]>(`${apiPaths.admin.talentAcquisition.processLogs.replace('{id}', id)}`).pipe(
			map((data: ProcessLog[]) => {
				// Format Reason
				data.forEach((processLog: ProcessLog) => {
					processLog.comments.forEach((comment: Comment) => {
						if (comment.rejection_reason && comment.rejection_reason?._id !== ALL_OPTIONS_ID) {
							comment.reason = comment.rejection_reason.translations[lang].name;
						}
					});
				});
				return data;
			}),
		);
	}

	downloadProcessLogs(payload: DownloadProcessLogs[]): Observable<{ file_key: string }> {
		return this.http.post<{ file_key: string }>(apiPaths.admin.talentAcquisition.downloadProcessLogs, {
			process_log: payload,
		});
	}

	getApplicantAnalysis(jobId: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.talentAcquisition.getApplicantAnalysis.replace('{id}', jobId)}`).pipe(
			map((data: any) => {
				let idealObject = {};
				data.forEach((item: any): any => {
					idealObject = { ...idealObject, ...item };
				});
				return idealObject;
			}),
		);
	}

	getInterviews(
		filters: object,
		jobApplicationId?: string,
		jobPostId?: string,
		stageId?: string,
	): Observable<ElasticResponse> {
		const params: any = {
			...filters,
		};
		if (jobPostId) {
			params.job_post = jobPostId;
		}
		if (stageId) {
			params.stage = stageId;
		}
		return this.http
			.get<ElasticResponse>(
				`${apiPaths.admin.talentAcquisition.interviews.replace('{id}', jobApplicationId || '')}`,
				{
					params,
				},
			)
			.pipe(
				map((data: ElasticResponse) => {
					return data;
				}),
			);
	}

	/**
	 * accept profile by hiring manager
	 * @return Observable
	 */
	acceptApplicant({
		applicant,
		reason,
		dates,
		approverId = '',
		interviewType,
	}: {
		applicant: string;
		reason: string;
		dates?: { dates?: Date[]; timezone?: string };
		approverId?: string;
		interviewType?: string;
	}): Observable<any> {
		const data: {
			reason?: string;
			approver_id?: string;
			dates?: Date[];
			timezone?: string;
			interview_type?: string;
		} = {};
		if (reason) {
			data.reason = reason;
		}
		if (dates) {
			data.dates = dates.dates;
			data.timezone = dates.timezone;
		}
		if (approverId !== '') {
			data.approver_id = approverId;
		}

		if (interviewType) {
			data.interview_type = interviewType;
		}

		return this.http.put(apiPaths.admin.talentAcquisition.acceptApplicant.replace('{id}', applicant), data).pipe(
			map((res: any) => {
				return res;
			}),
		);
	}

	rejectApplicant(applicant: string, reason: string, approverId: string = ''): Observable<any> {
		const data: { reason: string; approver_id?: string } = { reason };
		if (approverId !== '') {
			data.approver_id = approverId;
		}
		return this.http.put(apiPaths.admin.talentAcquisition.rejectApplicant.replace('{id}', applicant), data).pipe(
			map((res: any) => {
				return res;
			}),
		);
	}

	getSharedApplications(params: any = {}): Observable<SharedApplicationsList> {
		return this.http.get<SharedApplicationsList>(`${apiPaths.admin.talentAcquisition.sharedJobApplications}`, {
			params,
		});
	}

	submitSurvey(interviewId: string, evaluationData: any): Observable<any> {
		return this.http.post(
			`${apiPaths.admin.talentAcquisition.submitEvaluation.replace('{id}', interviewId)}`,
			evaluationData,
		);
	}

	getEvaluationResults(interviewId: string): Observable<Evaluation[]> {
		return this.http.get(apiPaths.admin.talentAcquisition.evaluationResults.replace('{id}', interviewId)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getSuggestedCandidates({
		jobPostId,
		activityStatus,
		page,
	}: {
		jobPostId: string;
		activityStatus: string | undefined;
		page: number;
	}): Observable<SuggestedCandidates> {
		return this.http
			.get(apiPaths.admin.talentAcquisition.suggestedCandidates.replace('{id}', jobPostId), {
				params: { page, ...(activityStatus && { activity_status: activityStatus }) },
			})
			.pipe(
				map((data: any) => {
					return data as SuggestedCandidates;
				}),
			);
	}

	getJobseekersWithSameRank(applicationId: string, rank: number, page: number): Observable<UsedRanks> {
		return this.http
			.get(
				`${apiPaths.admin.talentAcquisition.rankUsed
					.replace('{id}', applicationId)
					.replace('{rank}', rank.toString())}?page=${page}`,
			)
			.pipe(
				map((data: any) => {
					return data as UsedRanks;
				}),
			);
	}

	// add a rank to the application
	rankApplication(applicationId: string, rank: number): Observable<any> {
		return this.http
			.put(
				apiPaths.admin.talentAcquisition.rankApplication
					.replace('{id}', applicationId)
					.replace('{rank}', rank.toString()),
				{},
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getApplicationDocuments({
		applicationId,
		type,
	}: {
		applicationId: string;
		type?: string;
	}): Observable<ApplicantDocument[]> {
		return this.http
			.get(apiPaths.admin.talentAcquisition.findApplicationDocuments.replace('{id}', applicationId), {
				params: { ...(type && { type }) },
			})
			.pipe(
				map((data: any) => {
					const lang = upperCase(this.currentUserService.getCurrentLanguage());
					data.forEach((item: DropdownListItem) => {
						if (item.translations) {
							item.name = item.translations[lang].name;
						}
					});

					return data;
				}),
			) as Observable<ApplicantDocument[]>;
	}

	downloadApplicationDocuments({ applicationId }: { applicationId: string }): Observable<{ file_key: string }> {
		return this.http.get<{ file_key: string }>(
			apiPaths.admin.talentAcquisition.downloadApplicationDocuments.replace('{id}', applicationId),
		);
	}

	exportApplications(params: { [key: string]: string | string[] } = {}): Observable<{ file_key: string }> {
		const { job_post, ...exportable_fields } = params;
		return this.http.post<{ file_key: string }>(
			apiPaths.admin.talentAcquisition.exportApplications,
			{ ...exportable_fields },
			{ params: { job_post } },
		);
	}

	shareInterviewWithApprovers(id: string): Observable<InterviewGETModel> {
		return this.http.put<InterviewGETModel>(
			apiPaths.admin.talentAcquisition.shareInterviewWithApprovers.replace('{id}', id),
			{},
		);
	}

	acceptRejectInterview(
		id: string,
		data: { status: number; reason?: string; approver?: string },
	): Observable<InterviewGETModel> {
		return this.http.put<InterviewGETModel>(
			apiPaths.admin.talentAcquisition.acceptRejectInterview.replace('{id}', id),
			data,
		);
	}

	viewUploadedDocuments({ application }: { application: any }): void {
		console.log('here ?');
		const modalComponent =
			application?.job_post?.type === POST_TYPES.COURSE
				? CourseApplicationDocumentsModalComponent
				: ApplicationDocumentsModalComponent;
		const modalReference = this.modalService.open(modalComponent, { size: 'lg' });
		modalReference.componentInstance.applicationId = application?._id;
	}

	bulkFeedBackDownloadFile(): Observable<{ file_key: string }> {
		return this.http.get<{ file_key: string }>(apiPaths.admin.talentAcquisition.bulkFeedBackDownloadTemplate).pipe(
			map(data => {
				return data;
			}),
		);
	}

	bulkFeedBackUploadTemplateFile({
		payload,
	}: {
		payload: BulkFeedbackUploadTemplate;
	}): Observable<BulkFeedbackFileUploadCandidatesEmailListCheck> {
		return this.http.post<BulkFeedbackFileUploadCandidatesEmailListCheck>(
			apiPaths.admin.talentAcquisition.bulkFeedBackUploadTemplate,
			payload,
		);
	}

	exportExcelSharedOffer(params: HttpParams): Observable<{ file_key: string }> {
		return this.http.get<{ file_key: string }>(apiPaths.admin.talentAcquisition.exportSharedOffer, { params });
	}

	exportExcelSharedProfile(params: HttpParams): Observable<{ file_key: string }> {
		return this.http.get<{ file_key: string }>(apiPaths.admin.talentAcquisition.exportSharedProfile, { params });
	}

	exportExcelInterview(params: HttpParams): Observable<{ file_key: string }> {
		return this.http.get<{ file_key: string }>(apiPaths.admin.talentAcquisition.exportInterviews, { params });
	}

	getNextApplication(applicationId: string, params: { [key: string]: string }): Observable<string> {
		return this.http
			.get<{ _id: string }>(apiPaths.admin.talentAcquisition.getNextApplication.replace('{id}', applicationId), {
				params,
			})
			.pipe(
				map(data => {
					return data._id;
				}),
			);
	}

	openTeamFeedsModal(applicationId: string): void | undefined {
		const modalReference = this.modalService.open(ApplicationTeamFeedsModalComponent, {
			centered: true,
			size: 'xl',
		});
		modalReference.componentInstance.applicationId = applicationId;
	}

	openDetailedSortingCritiriaModal({
		sortingCriterias,
	}: {
		sortingCriterias: SortingCriteriaModel[];
	}): void | undefined {
		const modalReference = this.modalService.open(SortingCriteriaViewModalComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.sortingCriterias = sortingCriterias;
	}

	getExportableFieldsList({ job_id }: { job_id: string }): Observable<ExportableFieldsType> {
		return this.http.get<ExportableFieldsType>(
			apiPaths.admin.talentAcquisition.getExportableFieldsList.replace('{jobPostId}', job_id),
		);
	}

	saveSelectedInterviewersDataOnCahnge({
		applicationId,
		interviewers,
	}: {
		applicationId: string;
		interviewers: InterviewerPayload[];
	}): Observable<interviewerSuggestedDatesList> {
		return this.http.put<interviewerSuggestedDatesList>(
			apiPaths.admin.talentAcquisition.interviewerSuggestedDates.saveInterviewers.replace(
				'{application_id}',
				applicationId,
			),
			{ interviewers },
		);
	}

	requestSuggestedDate({
		applicationId,
		suggestedDatesItem,
	}: {
		applicationId: string;
		suggestedDatesItem: InterviewerSuggestedDatesItem;
	}): Observable<ApiResponse> {
		const interviewers = suggestedDatesItem?.interviewer_group
			? suggestedDatesItem?.interviewer_group.admins?.map(({ _id }) => _id)
			: [suggestedDatesItem.interviewer._id];
		return this.http.post<ApiResponse>(
			apiPaths.admin.talentAcquisition.interviewerSuggestedDates.requestSuggestedDate.replace(
				'{application_id}',
				applicationId,
			),
			{ interviewers },
		);
	}

	getInterviewersSuggestedDates({
		applicationId,
	}: {
		applicationId: string;
	}): Observable<interviewerSuggestedDatesList> {
		return this.http.get<interviewerSuggestedDatesList>(
			apiPaths.admin.talentAcquisition.interviewerSuggestedDates.getInterviewersSuggestedDates.replace(
				'{application_id}',
				applicationId,
			),
		);
	}

	saveSuggestedDates({
		application,
		suggested_dates,
	}: {
		application: string;
		suggested_dates: InterviewerSuggestedDate[];
	}): Observable<ApiResponse> {
		return this.http.post<ApiResponse>(
			apiPaths.admin.talentAcquisition.interviewerSuggestedDates.saveSuggestedDates.replace(
				'{application_id}',
				application,
			),
			{ suggested_dates },
		);
	}

	getInterviewersSuggestedDatesList(params: HttpParams): Observable<InterviewGETModelPaginated> {
		return this.http.get<InterviewGETModelPaginated>(
			apiPaths.admin.talentAcquisition.interviewerSuggestedDates.list,
			{ params },
		);
	}

	openBulkInviteCandidates({
		currentJobId = '',
		canApplyCandidatesToJob,
		selectedApplicantsIds,
		allPagesSelected,
		search_query,
		type,
	}: BulkBodyModel): void {
		const modalReference = this.modalService.open(
			canApplyCandidatesToJob ? ApplyToJobModalComponent : InviteCandidateToJobModalComponent,
			{ size: canApplyCandidatesToJob ? 'lg' : 'md' },
		);
		delete search_query?.page;
		delete search_query?.limit;
		modalReference.componentInstance.isBulkAction = true;
		if (type !== BULK_SHORTLIST_PAGES_TYPE.SUGGESTED_CANDIDATES) {
			modalReference.componentInstance.currentJobPost = currentJobId;
		}
		modalReference.result
			.then((jobId: string) => {
				this[canApplyCandidatesToJob ? 'bulkShortlistCandidates' : 'inviteCandidatesToApplyJob']({
					selectedJobId: jobId,
					allPagesSelected,
					selectedApplicantsIds,
					search_query,
					type,
				}).subscribe(() => {
					this.toastService.show(
						this.translateService.instant(
							`talent_acquisition.bulk_${
								canApplyCandidatesToJob ? 'shortlist' : 'invite'
							}_candidate_success_message`,
						),
						{
							classname: 'bg-success text-light',
						},
					);
				});
			})
			.catch(() => {});
	}

	inviteCandidatesToApplyJob({
		selectedJobId,
		selectedApplicantsIds,
		allPagesSelected,
		type,
		search_query,
	}: BulkBodyModel): Observable<{}> {
		return this.http.post(
			`${apiPaths.admin.talentAcquisition.bulkInviteCandidatesToApply.replace(
				'{jobPostId}',
				selectedJobId || '',
			)}`,
			{
				selected_items: selectedApplicantsIds,
				all_applications: allPagesSelected,
				type,
				search_query,
			},
		);
	}

	bulkShortlistCandidates({
		selectedJobId,
		allPagesSelected,
		selectedApplicantsIds,
		type,
		search_query,
	}: BulkBodyModel): Observable<{}> {
		return this.http.post(apiPaths.admin.talentAcquisition.bulkShortlistCandidates, {
			job_post: selectedJobId,
			selected_items: selectedApplicantsIds,
			all_applications: allPagesSelected,
			type,
			search_query,
		});
	}

	formatSelectedApplicantsIds({ selectedApplicantsIds }: { selectedApplicantsIds: string[] }): string[] {
		return selectedApplicantsIds?.map(id => id.replace('EX-', ''));
	}

	generateOfferExpirationDateInput({
		isOfferExpirationDateRequired,
	}: {
		isOfferExpirationDateRequired: boolean;
	}): DynamicInput {
		return {
			key: 'offer_expiration',
			label: 'talent_acquisition.offer_expiration_date',
			type: INPUT_BUILDER_TYPES.DATE,
			validations: {
				min: generateDateObject(new Date()),
				exists: isOfferExpirationDateRequired,
			},
			config: {
				removeControllerOnDestroy: true,
			},
		};
	}

	getWeightedActionFormItems({
		applicationId,
		stageId,
	}: {
		applicationId: string;
		stageId: string;
	}): Observable<WeightedFormField[]> {
		return this.http.get<WeightedFormField[]>(
			apiPaths.admin.talentAcquisition.weightedForm.getWeightedFormItems
				.replace('{application_id}', applicationId)
				.replace('{stage_id}', stageId),
		);
	}

	updateWeightedActionFormItems({
		applicationId,
		stageId,
		weightedFormData,
	}: {
		applicationId: string;
		stageId: string;
		weightedFormData: { [key: string]: WeightedFormItemPayload[] };
	}): Observable<WeightedFormField> {
		return this.http
			.post<WeightedFormField>(
				apiPaths.admin.talentAcquisition.weightedForm.createWeightedFormItems
					.replace('{application_id}', applicationId)
					.replace('{stage_id}', stageId),
				weightedFormData,
			)
			.pipe(
				map((data: WeightedFormField) => {
					return data;
				}),
			);
	}

	getWeightedFormCriterias(): Observable<WeightedFormAutoCalculatedFields[]> {
		return this.http
			.get<WeightedFormAutoCalculatedFields[]>(
				apiPaths.admin.talentAcquisition.weightedForm.getWeightedFormCriteria,
			)
			.pipe(
				map(data =>
					data.map(field => ({
						...field,
						key: field.name ?? '',
						name: this.getFieldTranslation.transform(field),
					})),
				),
			);
	}

	getReferenceCheckEasyApprovalDetails({
		applicationId,
		reference_email,
		checklist_id,
	}: {
		applicationId: string;
		reference_email: string;
		checklist_id: string;
	}) {
		return this.http.get<ReferenceCheckEasyApprovalDetails>(
			apiPaths.admin.talentAcquisition.getReferenceCheckEasyApproval.replace('{application_id}', applicationId),
			{ params: { reference_email, checklist_id } },
		);
	}

	sendReferenceCheckEasyApprovalDetails({
		applicationId,
		reference_email,
		reference_feedback,
		checklist_id,
		reference_company_name,
		reference_job_title,
		reference_phone_number,
		submitted_by_reference = false,
	}: {
		applicationId: string;
		reference_email: string;
		reference_feedback: ReferenceFeedback;
		checklist_id: string;
		reference_company_name?: string;
		reference_job_title?: string;
		reference_phone_number?: string;
		submitted_by_reference?: boolean;
	}) {
		return this.http.post<ReferenceCheckEasyApprovalDetails>(
			apiPaths.admin.talentAcquisition.getReferenceCheckEasyApproval.replace('{application_id}', applicationId),
			{
				reference_email,
				checklist_id,
				reference_company_name,
				reference_job_title,
				reference_phone_number,
				reference_feedback,
				submitted_by_reference,
			},
		);
	}

	openEditApproversModal({ stage, applicantIds }: { stage: Stage; applicantIds: string[] }): NgbModalRef {
		const modalRef = this.modalService.open(EditApproversModalComponent);
		modalRef.componentInstance.stage = stage;
		modalRef.componentInstance.applicantIds = applicantIds;
		return modalRef;
	}

	formatInterviewerOption({
		interviewer,
	}: {
		interviewer: Interviewer | InterviewerSuggestedDatesItem;
	}): {
		id: number;
		key: string;
		value: string;
		details: Interviewer | InterviewerSuggestedDatesItem;
	} {
		return {
			id: 0,
			key: interviewer?.interviewer_group?._id || interviewer?.interviewer?._id || interviewer?._id,
			value: this.getInterviewerLabel({ interviewer }),
			details: interviewer,
		};
	}

	getInterviewerLabel({ interviewer }: { interviewer: Interviewer | InterviewerSuggestedDatesItem }): string {
		if (
			interviewer?.interviewer_group ||
			('type' in interviewer &&
				(interviewer?.type === INTERVIEW_GROUP_TYPE.ADMIN_GROUP ||
					interviewer?.type === INTERVIEW_GROUP_TYPE.SPECIAL_GROUP))
		) {
			const groupName = interviewer?.interviewer_group?.name || interviewer?.name;
			return `${groupName} (${this.translateService.instant('interview.group')})`;
		}
		const { first_name, last_name, full_name } = interviewer?.interviewer || {};
		return interviewer?.name || full_name || `${first_name} ${last_name}`;
	}

	isEvaluationFormFilled({ evaluatedBy, interviewer }: { evaluatedBy: string; interviewer: Interviewer }) {
		return (
			interviewer?.interviewer?._id === evaluatedBy ||
			interviewer?.interviewer_group?.admins?.some(admin => admin._id === evaluatedBy)
		);
	}

	isUserCurrentInterviewer({ interviewer }: { interviewer: Interviewer }): boolean {
		return !!(
			interviewer?.interviewer?._id === this.currentUserId ||
			interviewer?.interviewer_group?.admins?.some(admin => admin._id === this.currentUserId)
		);
	}

	getInterviewersNames({ interviewers }: { interviewers: Interviewer[] }): string[] {
		const interviewersNames: string[] = [];

		interviewers?.forEach(({ interviewer, interviewer_group }) => {
			const groupName = interviewer_group?.name;
			const hasGroupAdmins = interviewer_group?.admins?.length;

			if (hasGroupAdmins) {
				interviewersNames.push(...this.getInterviewersGroupNames({ interviewerGroup: interviewer_group }));
				return;
			}

			if (interviewer) {
				const fullName = this.fullNamePipe.transform(interviewer);
				interviewersNames.push(groupName ? `${fullName} (${groupName})` : fullName);
			}
		});

		return interviewersNames;
	}

	getInterviewersGroupNames({ interviewerGroup }: { interviewerGroup: UserGroup }): string[] {
		return (
			interviewerGroup?.admins?.map(
				admin => `${this.fullNamePipe.transform(admin)} (${interviewerGroup.name})`,
			) || []
		);
	}

	checkIfEvaluationSubmitted({
		evaluationForm,
		userId,
		interview,
	}: {
		evaluationForm: Evaluation;
		userId: string;
		interview: InterviewGETModel;
	}): boolean {
		const evaluatedBy = evaluationForm?.by?._id;
		return (
			evaluatedBy === userId ||
			(evaluationForm?.submitted &&
				interview?.interviewers?.some(({ interviewer_group = {} }) => {
					const admins = interviewer_group?.admins;
					const isEvaluatorPartOfTheGroup = admins?.some(({ _id }) => _id === evaluatedBy);
					const isCurrentUserPartOfTheGroup = admins?.some(({ _id }) => _id === userId);
					return isEvaluatorPartOfTheGroup && isCurrentUserPartOfTheGroup;
				}))
		);
	}

	isOnHoldApplication({ application }: { application: Applicant | sharedApplicant }): boolean {
		return !!application?.on_hold?.active;
	}

	hasWeightedFormStage({ jobPost }: { jobPost: JobPostGETModel }): boolean {
		return !!jobPost?.stages_clone?.some(stage => stage?.actions?.[0]?.name === STAGE_ACTIONS.WEIGHTED_FORM);
	}

	getSalaryScaleStepperDetails({ application }: { application: Applicant }): StepModel[] {
		return (application?.salary_scale_units?.length
			? // this salary scale units will be fetched from job offers and stored in application salary_scale_units
			  // if salary_scale_units is empty, then fetch from job_post
			  application.salary_scale_units
			: application.job_post?.extra_details?.salary_scale_units
		)?.map(salaryScaleUnit => {
			return {
				levelName: salaryScaleUnit?.level?.name,
				unitName: this.getFieldTranslation?.transform(salaryScaleUnit),
			};
		});
	}

	downloadBulkCvs({ payload }: { payload: BulkCvDownloadPayload }) {
		this.http.post(apiPaths.admin.talentAcquisition.bulkCvDownload, payload).subscribe(() => {
			this.toastService.showToastMessage({
				message: this.translateService.instant('man_power_plan.generating_report'),
			});
		});
	}

	deleteApplicationDocument({
		applicationId,
		documentId,
	}: {
		applicationId: string;
		documentId: string;
	}): Observable<{}> {
		return this.http.delete(
			apiPaths.admin.talentAcquisition.deleteDocument
				.replace('{id}', applicationId)
				.replace('{documentId}', documentId),
		);
	}

	uploadDocument({ applicationId, payload }: { applicationId: string; payload: FormData }): Observable<{}> {
		return this.http.post(apiPaths.admin.talentAcquisition.uploadDocument.replace('{id}', applicationId), payload);
	}

	openUploadDocumentModal({ applicationId, isSubmitted }: { applicationId: string; isSubmitted: () => void }): void {
		const modalRef = this.modalService.open(ModalComponent);
		const componentInstance = modalRef.componentInstance;
		componentInstance.header = 'talent_acquisition.upload_document';
		componentInstance.submitLabel = 'others.upload';
		componentInstance.type = MODAL_TYPES.FORM;
		componentInstance.closeModalOnSubmit = false;
		componentInstance.confirmationType = MODAL_TYPE.SUBMIT;
		componentInstance.inputs = [
			{
				key: 'name',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: 'talent_acquisition.document_name',
				validations: { exists: true },
			},
			{
				key: 'file',
				type: INPUT_BUILDER_TYPES.UPLOAD,
				label: 'talent_acquisition.document',
				config: {
					hideTopLabel: true,
					accept: Object.values(CHECKLIST_FILE_TYPES).join(','),
					extensions: this.inputsGenertaorService.generateFileExtensions({
						acceptTypes: Object.values(CHECKLIST_FILE_TYPES),
					}),
				},
				validations: { exists: true },
			},
		];

		componentInstance.formSubmitted.subscribe((payload: FormData) => {
			componentInstance.isLoading = true;
			this.uploadDocument({
				applicationId,
				payload,
			}).subscribe(
				() => {
					this.toastService.showToastMessage({
						message: this.translateService.instant('talent_acquisition.document_uploaded_successfully'),
					});
					isSubmitted();
					modalRef.close();
				},
				() => {
					componentInstance.isLoading = false;
				},
			);
		});
	}

	openDeleteDocumentModal({
		applicationId,
		documentId,
		isSubmitted,
	}: {
		applicationId: string;
		documentId: string;
		isSubmitted: () => void;
	}): void {
		const modalRef = this.modalService.open(ModalComponent);
		const componentInstance = modalRef.componentInstance;
		componentInstance.header = 'talent_acquisition.delete_document';
		componentInstance.body = this.translateService.instant('talent_acquisition.delete_document_confirmation');
		componentInstance.closeModalOnSubmit = false;

		componentInstance.formSubmitted.subscribe(() => {
			componentInstance.isLoading = true;
			this.deleteApplicationDocument({
				applicationId,
				documentId,
			}).subscribe(
				() => {
					this.toastService.showToastMessage({
						message: this.translateService.instant('talent_acquisition.document_deleted_successfully'),
					});
					isSubmitted();
					modalRef.close();
				},
				() => {
					componentInstance.isLoading = false;
				},
			);
		});
	}

	getDefaultApplicationType({ isPostType = false }: { isPostType?: boolean } = {}): string {
		const screenVisibility = this.websiteSettings.screen_visibility;
		if (screenVisibility[SCREEN_KEYS.JOB_SCREEN]) {
			return isPostType ? POST_TYPES.JOB_POST : APPLICATION_TYPES.JOB_APPLICATION;
		} else if (screenVisibility[SCREEN_KEYS.COURSES]) {
			return isPostType ? POST_TYPES.COURSE : APPLICATION_TYPES.COURSE_APPLICATION;
		}
		return '';
	}

	initializeApplicationTypeInput({
		value,
		isFromJobTypes = false,
	}: {
		value: string;
		isFromJobTypes?: boolean;
	}): DynamicInput {
		return {
			config: {
				hideTopLabel: true,
				isSearchable: false,
				isWithClearAfterSelect: false,
			},
			key: 'type',
			label: '',
			options: isFromJobTypes
				? [
						{ _id: POST_TYPES.COURSE, option: 'fields_list.courses' },
						{ _id: POST_TYPES.JOB_POST, option: 'fields_list.jobs' },
				  ]
				: [
						{ _id: APPLICATION_TYPES.COURSE_APPLICATION, option: 'fields_list.courses' },
						{ _id: APPLICATION_TYPES.JOB_APPLICATION, option: 'fields_list.jobs' },
				  ],
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			answer: value ? [value] : undefined,
		};
	}

	viewPostDetails({ jobPost, isPublicPage = false }: { jobPost: JobPostGETModel; isPublicPage?: boolean }): void {
		if (jobPost.type === POST_TYPES.COURSE) {
			window.open(`${this.lanuage}/public/courses/${jobPost._id}`, '_self');
		} else {
			window.open(
				isPublicPage ? `jobs/details/${jobPost._id}` : `admin/man-power-plan/details;jobPostId=${jobPost._id}`,
				'_self',
			);
		}
	}
}
