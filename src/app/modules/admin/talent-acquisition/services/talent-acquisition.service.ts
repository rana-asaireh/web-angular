import { ElasticResponse, Hit } from '@shared/models/elastic.model';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { InterviewSlot, InterviewSlots, JobSeeker } from '@shared/models/applicant';
import { Applicant, ApplicantDocument, Applicants } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { APPLICATION_STAGES, LANGUAGE } from '@shared/constants';
import { SharedApplicationsList } from '@shared/models/shared-application.model';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { Stage } from '@shared/models/stages.model';
import { Folder, FolderJobseekers } from '@shared/models/folder.model';
import { SuggestedCandidates } from '@shared/models/suggested-candidates.model';
import { UsedRanks } from '@shared/models/used-rank.model';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { upperCase } from '@shared/utilities/string';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { JobCity } from '@shared/models/agency-shared-jobs.model';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class TalentAcquisitionService {
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private translate: TranslateService,
	) {}

	optionsList: any[] = [];
	MORE_ANALYSIS = {
		REVIEWED_STAGES: 'Applications Received By Stage',
		SUCCESS_RATIO: 'Success Ratio',
		DAYS_TO_HIRE: 'Days To Hire',
	};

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
	getApplicantsList(params = {}): Observable<ElasticResponse> {
		return this.http.get(apiPaths.admin.talentAcquisition.applicantsList, { params }).pipe(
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
	rejectCandidate(applicationId: string, reason: string): Observable<Applicants> {
		return this.http
			.put(`${apiPaths.admin.talentAcquisition.rejectCandidate.replace('{id}', applicationId)}`, { reason })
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

	getFolders(options: any = {}): Observable<any> {
		return this.http
			.get(
				`${apiPaths.admin.talentAcquisition.foldersList}
				?${options.page ? 'page=' + options.page : ''}
			    &${options.limit ? 'limit=' + options.limit : ''}`,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	createFolder(folder: { name: string }): Observable<any> {
		return this.http.post(apiPaths.admin.talentAcquisition.foldersList, folder).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteFolder(id: string): Observable<any> {
		return this.http.delete(apiPaths.admin.talentAcquisition.deleteFolder.replace('{id}', id)).pipe(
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
	getCandidateHistory(jobSeekerId: string): Observable<ElasticResponse> {
		return this.http
			.get<ElasticResponse>(`${apiPaths.admin.talentAcquisition.candidateHistory.replace('{id}', jobSeekerId)}`)
			.pipe(
				map((data: ElasticResponse) => {
					if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
						data.hits?.hits?.forEach((hit: Hit) => {
							translateDropDownField(hit._source?.job_post?.extra_details?.job_country);
							hit._source?.job_post?.extra_details?.job_city?.forEach((jobCity: JobCity) => {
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

	getApplicationById(id: string): Observable<Applicant> {
		return this.http.get(`${apiPaths.admin.talentAcquisition.getApplication.replace('{id}', id)}`).pipe(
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

	moveToStage(applicationId: string, stageId: string): Observable<any> {
		return this.http.put(`${apiPaths.admin.talentAcquisition.moveToStage.replace('{id}', applicationId)}`, {
			stage: stageId,
		});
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

	getProcessLogs(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.talentAcquisition.processLogs.replace('{id}', id)}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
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

				// calculate total and other value
				mainBarsData.forEach((value: any) => {
					value.total = 0;
					value.values.forEach((item: any) => {
						value.total += Number(item.percentage);
					});

					if (100 - Math.ceil(value.total)) {
						value.values.push({
							name: 'Other',
							percentage: 100 - Math.ceil(value.total),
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

	/**
	 * accept profile by hiring manager
	 * @return Observable
	 */
	acceptApplicant(applicant: string, reason: string): Observable<any> {
		return this.http
			.put(apiPaths.admin.talentAcquisition.acceptApplicant.replace('{id}', applicant), reason && { reason })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
	rejectApplicant(applicant: string, reason: string): Observable<any> {
		return this.http
			.put(apiPaths.admin.talentAcquisition.rejectApplicant.replace('{id}', applicant), { reason })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getSharedApplications(options: any): Observable<SharedApplicationsList> {
		return this.http.get<SharedApplicationsList>(
			`${apiPaths.admin.talentAcquisition.sharedJobApplications}?page=${options?.page || '1'}&sort=updatedAt:-1`,
		);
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

	submitEvaluation(interviewId: string, evaluationData: any): Observable<any> {
		return this.http.post(
			`${apiPaths.admin.talentAcquisition.submitEvaluation.replace('{id}', interviewId)}`,
			evaluationData,
		);
	}

	getEvaluationResults(interviewId: string): Observable<EvaluationResult[]> {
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

	generatePdfTemplate(jobSeeker: JobSeeker): void {
		console.log(jobSeeker);
		const currentLang = this.translate.currentLang.toUpperCase();
		console.log(`<html lang="en">
<head>
    <title>pdf</title>
    <style>
        body {
            margin: 15px;
        }
        .d-flex {
            display: flex;
            flex-wrap: wrap;
        }
        .flex-column {
            flex-direction: column;
        }
        .flex-row {
            flex-direction: row!important;
        }
        .justify-content-between{
            justify-content: space-between;
        }
        .w-100 {
            width: 100%;
        }
        .mt-5 {
            margin-top: 5px;
        }
        .mx-10 {
            margin-right: 10px;
            margin-left: 10px;
        }
        .section-body {
            margin-top: 20px;
        }
        .section-body h2{
            padding-bottom: 5px;
           border-bottom: 1px solid silver;
        }
        .section-body div {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
        }
        .section-item {
            display: flex;
            flex-direction: column;
            margin-right: 10px;
            margin-top: 15px;
            width: 300px;
        }
        .extended-fields-container {
            border-top: 1px solid silver;
        }
    </style>
</head>
<body>
    <div class="d-flex flex-column w-100">
        <div class="d-flex">
            <img src="https://picsum.photos/200" alt="profile-pic">
            <div class="mx-10">
                <h2>${jobSeeker.full_name}</h2>
                <h6>current-work experience</h6>
                <h6>${jobSeeker.current_city_of_residence?.translations?.[currentLang].job_seeker} - ${
			jobSeeker.current_country_of_residence?.translations?.[currentLang]?.job_seeker
		}</h6>
                <h6>${jobSeeker.employee_id}</h6>
                <p>${jobSeeker.summary}</p>
            </div>
        </div>
        <div class="section-body">
            <h2>Contact Details</h2>
            <div class="d-flex w-100">
                <div class="d-flex w-100">
                    <div class="section-item flex-row">
                        <label>Email</label>
                        <p>${jobSeeker.email}</p>
                    </div>
                    <div class="section-item flex-row">
                        <label>Phone</label>
                        <p>${jobSeeker.mobile_number}</p>
                    </div>
                </div>
            </div>
        </div>
        <div class="section-body">
            <h2>General Information</h2>
            <div class="d-flex w-100">
                <div class="section-item">
                    <label>Nationality</label>
                    <p>${jobSeeker.nationality?.translations?.[currentLang].job_seeker}</p>
                </div>
                <div class="section-item">
                    <label>Marital Status</label>
                    <p>-</p>
                </div>
                <div class="section-item">
                    <label>Date Of Birth</label>
                    <p>${jobSeeker.date_of_birth}</p>
                </div>
                <div class="section-item">
                    <label>Home Address</label>
                    <p>-</p>
                </div>
                <div class="section-item">
                    <label>Residence Id</label>
                    <p>-</p>
                </div>
                <div class="section-item">
                    <label>Gender</label>
                    <p>${jobSeeker.gender?.translations?.[currentLang].job_seeker}</p>
                </div>
                <div class="section-item">
                    <label>Visa Status</label>
                    <p>-</p>
                </div>
                <div class="section-item">
                    <label>Driving Licence</label>
                    <p>-</p>
                </div>
                <div class="section-item">
                    <label>Sector</label>
                    <p>-</p>
                </div>
                <div class="section-item">
                    <label>Functional Area</label>
                    <p>-</p>
                </div>
                <div class="section-item">
                    <label>Highest Education</label>
                    <p>${jobSeeker.highest_education?.translations?.[currentLang].job_seeker}</p>
                </div>
                <div class="section-item">
                    <label>Experience Level</label>
                    <p>-</p>
                </div>
                 <div class="section-item">
                    <label>Years of Experience</label>
                    <p>${jobSeeker.years_of_experience}</p>
                </div>
                <div class="section-item">
                    <label>Languages</label>
                    <p>-</p>
                </div>
                <div class="section-item">
                    <label>Residency Status</label>
                    <p>-</p>
                </div>
                <div class="section-item">
                    <label>Driving License Issued From</label>
                    <p>-</p>
                </div>
            </div>
        </div>
        <div class="section-body">
            <h2>Work Experience</h2>
            <div class="d-flex w-100">
                <div class="d-flex w-100">
                    <div class="section-item">
                        <label>Job</label>
                    </div>
                    <div class="section-item">
                        <label>company</label>
                    </div>
                    <div class="section-item">
                        <label>sector</label>
                    </div>
                    <div class="section-item">
                        <label>city, country</label>
                    </div>
                    <div class="section-item">
                        <label>start date - end date</label>
                    </div>
                    <div class="section-item">
                        <label>Roles and Responsibilities</label>
                        <div><span>Role 1</span><span> Role 2</span></div>
                    </div>
                    <div> extended fields ...</div>
                </div>
            </div>
        </div>
        <div class="section-body">
            <h2>${this.translate.instant('job_seeker.education')}</h2>
            <div class="d-flex w-100">
                <div class="d-flex w-100">
                    <div class="section-item">
                        <label>city, country</label>
                    </div>
                    <div class="section-item">
                        <label>Education Qualification</label>
                    </div>
                    <div class="section-item">
                        <label>Grading System</label>
                    </div>
                    <div class="section-item">
                        <label>Grade</label>
                    </div>
                    <div class="section-item">
                        <label>start date - end date</label>
                    </div>
                    <div> extended fields ...</div>
                </div>
            </div>
        </div>
        <div class="section-body">
            <h2>Education</h2>
            <div class="d-flex w-100">
                <div class="d-flex w-100">
                    <div class="section-item">
                        <label>certificate</label>
                    </div>
                    <div class="section-item">
                        <label>Institute Name</label>
                    </div>
                    <div class="section-item">
                        <label>start date - end date</label>
                    </div>
                    <div class="section-item">
                        <label>Doc link</label>
                    </div>
                </div>
            </div>
        </div>
        <div class="section-body">
            <h2>Skill</h2>
            <div class="d-flex w-100">
                <div class="d-flex w-100">
                    <div class="section-item">
                        <label>Skill</label>
                        <p>Level</p>
                    </div>
                </div>
            </div>
        </div>
        <div class="section-body extended-fields-container">
            <div class="d-flex w-100">
                <div class="d-flex w-100">
                    <div class="section-item">
                        <label>Extended Field 1</label>
                        <p>Value</p>
                    </div>
                    <div class="section-item">
                        <label>Extended Field 2</label>
                        <p>Value</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
`);
	}
}
