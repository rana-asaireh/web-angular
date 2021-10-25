import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { Agency, AgencyStatistics, BulkCVObject, CandidateData } from '@shared/models/agency.model';
import { AgencySharedJobsGetModel } from '@shared/models/agency-shared-jobs.model';
import { Applicants } from '@shared/models/applicant';
import { SUPPRESS_ERRORS_FLAG, TOAST_DEFAULT_DELAY } from '@shared/constants';
import * as Excel from 'exceljs';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { ErrorResponse } from '@shared/models/errors.model';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class AgencyService {
	optionsList: any[] = [];

	constructor(
		private http: HttpClient,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
	) {}

	getAgenciesList(params: { [key: string]: any }): Observable<any> {
		params = {
			...params,
			sort: '_id:-1',
			lang: this.currentUserService.getCurrentLanguage(),
		};
		return this.http.get(`${apiPaths.agency.getAll}`, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	searchAgencies(params = {}): Observable<any> {
		return this.http.get(apiPaths.agency.search, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	addNewAgency(body: any): Observable<any> {
		return this.http.post(`${apiPaths.agency.add}`, body).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	updateAgency(body: any, agencyId: string): Observable<any> {
		return this.http.put(`${apiPaths.agency.update.replace('{id}', agencyId)}`, body).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteAgency(body: any): Observable<any> {
		return this.http
			.delete(`${apiPaths.agency.delete.replace('{id}', body._id)}${body.deleted ? '?_restore=' + true : ''}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	shareJobToAgency(jobId: string, body: any): Observable<any> {
		return this.http
			.post(`${apiPaths.agency.shareJobToAgency.replace('{job_id}', jobId)}`, {
				agencies: body,
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	shareApplicationToAgency(applicationId: string, agency: any): Observable<any> {
		return this.http
			.put(`${apiPaths.agency.shareApplicationToAgency.replace('{application_id}', applicationId)}`, {
				agency,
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
			});
		});

		return this.optionsList;
	}

	getAgencyStatistics(agencyId: string | undefined): Observable<AgencyStatistics> {
		let param = '';
		if (agencyId) {
			param = `?id=${agencyId}`;
		}
		return this.http.get(`${apiPaths.agency.statistics}${param}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getAgencyDetails(agencyId: string): Observable<Agency> {
		return this.http.get(`${apiPaths.agency.details.replace('{id}', agencyId)}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getSharedJobs(params = {}): Observable<AgencySharedJobsGetModel> {
		return this.http.get(apiPaths.agency.sharedJobs, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	applyToJob(candidateData: CandidateData): Observable<any> {
		return this.http.post(apiPaths.agency.applyToJob, candidateData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getUploadedApplicationsToJobPost(
		jobPostId: string,
		options: { page: number; params: { name: string; value: string }[] },
	): Observable<Applicants> {
		let params = new HttpParams();
		params = params.append('job_post', jobPostId);
		params = params.append('page', options.page + '');
		params = params.append('sort', 'createdAt:-1');
		options.params.forEach(param => {
			params = params.append(param.name, param.value);
		});
		return this.http.get(apiPaths.agency.uploadedApplications, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getSharedApplicationsWithAgency(params = {}): Observable<any> {
		return this.http.get(`${apiPaths.agency.sharedApplications}`, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getBulkCvTemplate(): Observable<any> {
		const headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
		return this.http.get(apiPaths.agency.bulkCvsTemplate, { headers, responseType: 'blob' }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	validateBulkCvs(cvs: any): Observable<any> {
		return this.http.patch(apiPaths.agency.validateBulkCvs, cvs, {
			params: new HttpParams().append(SUPPRESS_ERRORS_FLAG, 'true'),
		});
	}

	validateCvsFile(file: File, jobPostId: string): Observable<boolean> {
		const wb = new Excel.Workbook();
		const reader = new FileReader();
		const subject = new Subject<boolean>();
		reader.readAsArrayBuffer(file);
		reader.onload = () => {
			const buffer = reader.result;
			if (buffer) {
				const rows: BulkCVObject[] = [];
				wb.xlsx.load(buffer as any).then(workbook => {
					const sheet = workbook.getWorksheet(1);
					sheet?.eachRow((row, index) => {
						if (index > 1) {
							rows.push(this.parseRow(row, jobPostId));
						}
					});
					if (rows.length) {
						this.validateBulkCvs(rows).subscribe(
							() => {
								subject.next(false);
								this.toastService.show(
									this.translateService.instant(
										'agency.bulk_upload_completed_successfully_check_your_email_for_detailed_report',
									),
									{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
								);
							},
							(error: any) => {
								this.showErrorsListPopup(error);
								subject.next(true);
							},
						);
					}
				});
			}
		};
		return subject.asObservable();
	}

	parseRow(row: Excel.Row, jobPostId: string): any {
		return {
			first_name: row.getCell(1).text || undefined,
			last_name: row.getCell(2).text || undefined,
			email: row.getCell(3).text || undefined,
			mobile_number: row.getCell(4).text || undefined,
			job_title: row.getCell(5).text || undefined,
			sector_experience: row.getCell(6).text || undefined,
			current_country_of_residence: row.getCell(7).text || undefined,
			current_city_of_residence: row.getCell(8).text || undefined,
			gender: row.getCell(9).text || undefined,
			profile_picture: row.getCell(10).text || undefined,
			cvs: (row.getCell(11).text ? row.getCell(11).text.split(',') : undefined) || undefined,
			date_of_birth: yearMonthDay(generateDateObject(row.getCell(12).value)) || undefined,
			nationality: row.getCell(13).text || undefined,
			highest_education: row.getCell(14).text || undefined,
			certificates: (row.getCell(15).text ? row.getCell(15).text.split(',') : undefined) || undefined,
			years_of_experience: row.getCell(16).text || undefined,
			last_month_salary: row.getCell(17).text || undefined,
			expected_monthly_salary: row.getCell(18).text || undefined,
			availability: row.getCell(19).value ? yearMonthDay(generateDateObject(row.getCell(19).value)) : undefined,
			visa_status: row.getCell(20).text || undefined,
			visa_expiry_date: row.getCell(21).value
				? yearMonthDay(generateDateObject(row.getCell(21).value))
				: undefined,
			job_post: jobPostId,
		};
	}

	showErrorsListPopup(errorResponse: ErrorResponse): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		const errorsMap = {};
		errorResponse.error.errors.forEach(error => {
			const numberMatch = error.msg.match(/^\d+|\d+\b|\d+(?=\w)/g);
			const rowNumber = numberMatch ? +numberMatch[0] : 0;
			const regularExpression = new RegExp(`at row: ` + rowNumber.toString());
			if (errorsMap[rowNumber]) {
				errorsMap[rowNumber] += `<span class="fs-14 font-weight-normal px-4 text-danger">${error.msg.replace(
					regularExpression,
					'',
				)}</span>`;
			} else {
				errorsMap[
					rowNumber
				] = `<div class="d-flex flex-column align-items-start mb-3">${this.translateService.instant(
					'row',
				)} ${rowNumber}: <span class="fs-14 font-weight-normal px-4 text-danger">${error.msg.replace(
					regularExpression,
					'',
				)}</span>`;
			}
		});
		modal.componentInstance.body = `<div> ${Object.values(errorsMap).reduce((acc: string, errorMsg) => {
			return acc + errorMsg + '</div>';
		}, '')} </div>`;

		modal.componentInstance.header = this.translateService.instant('others.validation_errors');
		modal.componentInstance.type = MODAL_TYPES.ERROR;
	}
}
