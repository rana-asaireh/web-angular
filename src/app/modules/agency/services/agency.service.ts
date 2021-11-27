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
					const firstRow = sheet.getRow(1);
					sheet?.eachRow((row, index) => {
						if (index > 1) {
							rows.push(this.parseRow(firstRow, row, jobPostId));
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

	parseRow(firstRow: Excel.Row, row: Excel.Row, jobPostId: string): any {
		return {
			first_name: this.getCellValue(firstRow, row, 'first_name')?.text,
			last_name: this.getCellValue(firstRow, row, 'last_name')?.text,
			email: this.getCellValue(firstRow, row, 'email')?.text,
			mobile_number: this.getCellValue(firstRow, row, 'mobile_number')?.text,
			job_title: this.getCellValue(firstRow, row, 'job_title')?.text,
			sector_experience: this.getCellValue(firstRow, row, 'sector_experience')?.text,
			current_country_of_residence: this.getCellValue(firstRow, row, 'current_country_of_residence')?.text,
			undefined,
			current_city_of_residence: this.getCellValue(firstRow, row, 'current_city_of_residence')?.text,
			gender: this.getCellValue(firstRow, row, 'gender')?.text,
			profile_picture: this.getCellValue(firstRow, row, 'profile_picture')?.text,
			cvs:
				(this.getCellValue(firstRow, row, 'cvs')?.text
					? this.getCellValue(firstRow, row, 'cvs')?.text.split(',')
					: undefined) || undefined,
			date_of_birth:
				yearMonthDay(generateDateObject(this.getCellValue(firstRow, row, 'date_of_birth')?.value)) || undefined,
			nationality: this.getCellValue(firstRow, row, 'nationality')?.text || undefined,
			highest_education: this.getCellValue(firstRow, row, 'highest_education')?.text || undefined,
			certificates:
				(this.getCellValue(firstRow, row, 'certificates')?.text
					? this.getCellValue(firstRow, row, 'certificates')?.text.split(',')
					: undefined) || undefined,
			years_of_experience: this.getCellValue(firstRow, row, 'years_of_experience')?.text || undefined,
			last_month_salary: this.getCellValue(firstRow, row, 'last_month_salary')?.text || undefined,
			expected_monthly_salary: this.getCellValue(firstRow, row, 'expected_monthly_salary')?.text || undefined,
			availability: this.getCellValue(firstRow, row, 'availability').value
				? yearMonthDay(generateDateObject(this.getCellValue(firstRow, row, 'availability').value))
				: undefined,
			visa_status: this.getCellValue(firstRow, row, 'visa_status')?.text || undefined,
			visa_expiry_date: this.getCellValue(firstRow, row, 'visa_expiry_date').value
				? yearMonthDay(generateDateObject(this.getCellValue(firstRow, row, 'visa_expiry_date').value))
				: undefined,
			job_post: jobPostId,
		};
	}

	getCellValue(firstRow: Excel.Row, row: Excel.Row, field: string): any {
		return this.getColumnIndex(field, firstRow) > -1
			? row.getCell(this.getColumnIndex(field, firstRow))
			: undefined;
	}

	getColumnIndex(key: string, firstRow: Excel.Row): number {
		let columnIndex = -1;
		switch (key) {
			case 'first_name':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'First Name') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'last_name':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Last Name') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'email':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Email') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'mobile_number':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Mobile Number') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'job_title':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Job Title') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'sector_experience':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Sector Experience') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'current_country_of_residence':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Country of Residence') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'current_city_of_residence':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'City of Residence') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'gender':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Gender') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'profile_picture':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Profile Picture / Optional') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'cvs':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Cvs (comma separated)') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'date_of_birth':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Date of Birth') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'nationality':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Nationality') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'highest_education':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Highest Education') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'certificates':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Certificates (comma separated) / Optional') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'years_of_experience':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Years of Experience') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'last_month_salary':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Last Month Salary') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'expected_monthly_salary':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Expected Monthly Salary') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'availability':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Availability') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'visa_status':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Visa Status') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			case 'visa_expiry_date':
				firstRow.eachCell((cell, columnNumber) => {
					if (cell.value === 'Visa Expiry Date / Optional') {
						columnIndex = columnNumber;
					}
				});
				return columnIndex;

			default:
				return columnIndex;
		}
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
