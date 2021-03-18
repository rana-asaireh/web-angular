import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { Stage } from '@shared/models/stage';
import { Applicants } from '@shared/models/applicant';

@Injectable({
	providedIn: 'root',
})
export class TalentAcquisitionService {
	constructor(private http: HttpClient) {}

	optionsList: any[] = [];

	/**
	 * get stages list
	 * @return Observable
	 */
	getStagesList(jobId: string): Observable<Stage[]> {
		return this.http.get(`${apiPaths.admin.talentAcquisition.stagesList}?job_post=${jobId}`).pipe(
			map((stages: any) => {
				let totalCount = 0;
				// always add new static stage at the beginning applications
				stages.forEach((stage: any) => {
					totalCount += stage.total_job_applications;
				});
				stages.unshift({
					name: 'Applications',
					total_job_applications: totalCount,
				});
				return stages as Stage[];
			}),
		);
	}

	/**
	 * get applicants list
	 * @return Observable
	 */
	getApplicantsList(jobId: string, stage: string = '', page: number = 1): Observable<Applicants> {
		return this.http
			.get(`${apiPaths.admin.talentAcquisition.applicantsList}?job_post=${jobId}&stage=${stage}&page=${page}`)
			.pipe(
				map((data: any) => {
					return data as Applicants;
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
	rejectCandidate(applicationId: string): Observable<Applicants> {
		return this.http
			.put(`${apiPaths.admin.talentAcquisition.rejectCandidate.replace('{id}', applicationId)}`, {})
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

	// fill options list of drop down
	fillDropDownOption(listArray: any): any {
		this.optionsList = [];
		return listArray.map((item: any) => {
			this.optionsList.push({
				id: item._id,
				name: item.job_seeker,
			});
		});
	}

	// get file data
	getFile(fileKey: string): Observable<any> {
		return this.http.get(`${apiPaths.files.getFile.replace('{file_key}', fileKey)}`, { responseType: 'blob' }).pipe(
			map((result: any) => {
				return result;
			}),
		);
	}
}
