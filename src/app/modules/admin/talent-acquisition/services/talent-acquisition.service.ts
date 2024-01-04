import { ElasticResponse } from '@shared/models/elastic.model';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { InterviewSlot, InterviewSlots, JobSeeker } from '@shared/models/applicant';
import { Applicant, ApplicantDocument, Applicants } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { SharedApplicationsList } from '@shared/models/shared-application.model';
import { Evaluation } from '@shared/models/evaluation.model';
import {
	BulkFeedbackFileUploadCandidatesEmailListCheck,
	BulkFeedbackUploadTemplate,
	Stage,
} from '@shared/models/stages.model';
import { Folder, FolderJobseekers } from '@shared/models/folder.model';
import { SuggestedCandidates } from '@shared/models/suggested-candidates.model';
import { UsedRanks } from '@shared/models/used-rank.model';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { upperCase } from '@shared/utilities/string';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { JobCity } from '@shared/models/agency-shared-jobs.model';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { TranslateService } from '@ngx-translate/core';
import { DownloadProcessLogs, ProcessLog } from '@shared/models/process-logs.model';
import { Comment } from '@shared/models/team-feeds.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { ALL_OPTIONS_ID } from '@shared/constants/general';
import { APPLICATION_STAGES } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { ApplicationDocumentsModalComponent } from '../application-page/application-sub-stages/application-documents/application-documents-modal/application-documents-modal.component';
import { UpdateNominatedCandidate } from '@shared/models/nominated-candidate.model';
import { isNotNullable } from '@shared/utilities/object';
import { ApplicantHistory } from '@shared/models/applicant-history';
import { ApplicationTeamFeedsComponent } from '../application-page/application-sub-stages/application-team-feeds/application-team-feeds.component';

@Injectable({
	providedIn: 'root',
})
export class TalentAcquisitionService {
	private stageToViewObservable = new BehaviorSubject<any>({});
	stageToViewObservable$ = this.stageToViewObservable.asObservable();
	allFiltersAggregations: Filters | null = null;
	optionsList: any[] = [];
	MORE_ANALYSIS = {
		REVIEWED_STAGES: 'Applications Received By Stage',
		SUCCESS_RATIO: 'Success Ratio',
		DAYS_TO_HIRE: 'Days To Hire',
	};

	propagatestageToViewObservable(stageToView: Stage): void {
		this.stageToViewObservable.next(stageToView);
	}

	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private translateFieldService: TranslateFieldService,
		private translateService: TranslateService,
		private processFilterService: ProcessFiltersService,
		private modalService: NgbModal,
		private toastService: ToastService,
	) {}

	/**
	 * get stages list
	 * @return Observable
	 */
	getStagesList(jobId: string, showApplication = true): Observable<Stage[]> {
		return this.http.get(`${apiPaths.admin.stagesBuilder.stagesList}?sort=order:asc&limit=20&id=${jobId}`).pipe(
			map((response: any) => {
				const stages = response?.docs;
				let totalCount = 0;
				// always add new static stage at the beginning applications
				stages?.forEach((stage: any) => {
					totalCount += stage.applications_count;
				});

				if (showApplication) {
					stages?.unshift({
						name: 'Applications',
						applications_count: totalCount,
						fixed_name: APPLICATION_STAGES.APPLICATION,
					});
				}

				return stages as Stage[];
			}),
		);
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
		reason: { reason?: string; caused_by: string; rejection_reason: string; notify_candidate: boolean },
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
	 * update tags
	 * @return Observable
	 */
	submitTags(jobApplicationId: string, tagsList: any): Observable<Applicants> {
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
	rateCandidate(jobSeekerId: string, ratingData: any): Observable<Applicants> {
		return this.http
			.put(`${apiPaths.admin.talentAcquisition.rateCandidate.replace('{id}', jobSeekerId)}`, ratingData)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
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

	getJobseekersInFolder(id: string = '', options: any = {}): Observable<FolderJobseekers> {
		return this.http
			.get(`${apiPaths.admin.talentAcquisition.foldersJobseekers.replace('{id}', id)}`, { params: options })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getFolderData(id: string = ''): Observable<Folder> {
		return this.http.get(`${apiPaths.admin.talentAcquisition.getFolder.replace('{id}', id)}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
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
	uploadCandidateCV(cvFormData: any): Observable<any> {
		return this.http.post(`${apiPaths.admin.talentAcquisition.uploadCandidateCV}`, cvFormData).pipe(
			map((data: any) => {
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

	getJobPostById(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.jobPosting.getItem.replace('{job_post_id}', id)}`).pipe(
			map((data: any) => {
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
	inviteCandidate(interview: any): Observable<Applicants> {
		return this.http.post(apiPaths.admin.talentAcquisition.interviews.replace('{id}', ''), interview).pipe(
			map((data: any) => {
				return data;
			}),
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

	moveToStage(applicationId: string, stageId: string, notifyCandidate: boolean, htmlProfile = ''): Observable<any> {
		const data: { stage: string; notifyCandidate: boolean; html_profile?: string } = {
			stage: stageId,
			notifyCandidate,
		};
		if (htmlProfile !== '') {
			data.html_profile = htmlProfile;
		}
		return this.http.put(`${apiPaths.admin.talentAcquisition.moveToStage.replace('{id}', applicationId)}`, data);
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
		const otherBars = [
			this.MORE_ANALYSIS.REVIEWED_STAGES,
			this.MORE_ANALYSIS.SUCCESS_RATIO,
			this.MORE_ANALYSIS.DAYS_TO_HIRE,
		];

		return this.http.get(`${apiPaths.admin.talentAcquisition.getApplicantAnalysis.replace('{id}', jobId)}`).pipe(
			map((data: any) => {
				const otherBarsData = data.filter((item: any) => {
					return otherBars.includes(item.name);
				});

				const mainBarsData = data.filter((item: any) => {
					return !otherBars.includes(item.name);
				});

				mainBarsData.forEach((item: any) => {
					item.name = this.translateFieldService.translateField(item, 'name');
					if (Array.isArray(item.values)) {
						item.values?.forEach((value: any) => {
							if (value.name === 'Unknown') {
								value.name = this.translateService.instant('others.unknown');
							} else if (!value.translations) {
								if (item.name !== 'Applications Received By Age Group') {
									value.name = this.translateService.instant(`others.${value.name}`);
								}
							} else {
								value.name = this.translateFieldService.translateField(value);
							}
						});
					}
				});
				// calculate total and other value
				mainBarsData.forEach((value: any) => {
					value.total = 0;
					value.values.forEach((item: any) => {
						value.total += Number(item.percentage);
					});

					if (100 - Math.ceil(value.total)) {
						value.values.push({
							name: this.translateService.instant('others.other'),
							percentage: 100 - value.total,
						});
					}
				});
				return { mainBarsData, otherBarsData };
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
		if (jobApplicationId) {
			params.job_application = jobApplicationId;
		}
		if (jobPostId) {
			params.job_post = jobPostId;
		}
		if (stageId) {
			params.stage = stageId;
		}
		return this.http
			.get<ElasticResponse>(`${apiPaths.admin.talentAcquisition.interviews.replace('{id}', '')}`, {
				params,
			})
			.pipe(
				map((data: ElasticResponse) => {
					return data;
				}),
			);
	}

	getInterviewsDataBase(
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
	acceptApplicant(
		applicant: string,
		reason: string,
		dates?: { dates?: Date[]; timezone?: string },
		approverId: string = '',
	): Observable<any> {
		const data: { reason?: string; approver_id?: string; dates?: Date[]; timezone?: string } = {};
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

	/**
	 * send action request on checklist with upload
	 * @return Observable
	 */
	checklistWithDocumentAction(actionData: any): Observable<Applicants> {
		return this.http
			.put(
				`${apiPaths.admin.talentAcquisition.checklistWithDocumentAction.replace(
					'{id}',
					actionData.applicationId,
				)}`,
				actionData,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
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

	getSuggestedCandidates(jobPostId: string, page: number): Observable<SuggestedCandidates> {
		return this.http
			.get(`${apiPaths.admin.talentAcquisition.suggestedCandidates.replace('{id}', jobPostId)}?page=${page}`)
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

	getApplicationDocuments(applicationId: string): Observable<ApplicantDocument[]> {
		return this.http
			.get(apiPaths.admin.talentAcquisition.findApplicationDocuments.replace('{id}', applicationId))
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

	exportApplications(params: { [key: string]: string | string[] } = {}): Observable<{ file_key: string }> {
		return this.http.get<{ file_key: string }>(apiPaths.admin.talentAcquisition.exportApplications, { params });
	}

	shareInterviewWithApprovers(id: string): Observable<InterviewGETModel> {
		return this.http.put<InterviewGETModel>(
			apiPaths.admin.talentAcquisition.shareInterviewWithApprovers.replace('{id}', id),
			{},
		);
	}

	acceptRejectInterview(
		id: string,
		data: { status: number; reason: string; approver?: string },
	): Observable<InterviewGETModel> {
		return this.http.put<InterviewGETModel>(
			apiPaths.admin.talentAcquisition.acceptRejectInterview.replace('{id}', id),
			data,
		);
	}

	openApplicantDocumentsService(documents: ApplicantDocument[]): void {
		if (documents?.length) {
			const modal = this.modalService.open(ApplicationDocumentsModalComponent);
			modal.componentInstance.documents = documents;
			modal.result.then(() => {}).catch(() => {});
		} else {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.no_evaluation_forms_for_this_candidate'),
				{
					classname: 'bg-danger text-light',
				},
			);
		}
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
		const modalReference = this.modalService.open(ApplicationTeamFeedsComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
			windowClass: 'modal-dialog-scrollable',
		});
		modalReference.componentInstance.applicationId = applicationId;
		modalReference.componentInstance.isModal = true;
	}
}
