import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import {
	Agency,
	AgencyDocument,
	AgencyStatistics,
	BulkCVObject,
	CandidateData,
	PaginatedAgencyDocument,
} from '@shared/models/agency.model';
import { JobCity } from '@shared/models/agency-shared-jobs.model';
import * as Excel from 'exceljs';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { ErrorResponse } from '@shared/models/errors.model';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ElasticResponse, Hit } from '@shared/models/elastic.model';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import {
	BULK_CANDIDATE_UPLOAD_SHEET_NAME,
	BULK_UPLOAD_SHEET_NAME,
	SUPPRESS_ERRORS_FLAG,
} from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { Params } from '@angular/router';
import { AgencyCandidate, AgencyCandidates } from '@shared/models/applicant';
import { UploadCvSubmitComponent } from '../shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TalentAcquisitionService } from '../../admin/talent-acquisition/services/talent-acquisition.service';

@Injectable({
	providedIn: 'root',
})
export class AgencyService {
	optionsList: any[] = [];
	websiteSettings!: WebsiteSettings;
	statisticsSubject: Subject<void> = new Subject<void>();

	constructor(
		private http: HttpClient,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	fieldsMap: any = {
		first_name: 'First Name',
		last_name: 'Last Name',
		email: 'Email',
		mobile_number: 'Mobile Number',
		job_title: 'Job Title',
		sector_experience: 'Sector Experience',
		current_country_of_residence: 'Country of Residence',
		current_city_of_residence: 'City of Residence',
		gender: 'Gender',
		profile_picture: 'Profile Picture / Optional',
		cvs: 'Cvs (comma separated)',
		date_of_birth: 'Date of Birth',
		nationality: 'Nationality',
		highest_education: 'Highest Education',
		certificates: 'Certificates (comma separated) / Optional',
		years_of_experience: 'Years of Experience',
		last_month_salary: 'Last Month Salary',
		expected_monthly_salary: 'Expected Monthly Salary',
		availability: 'Availability',
		visa_status: 'Visa Status',
		visa_expiry_date: 'Visa Expiry Date / Optional',
		job_post: 'Job Post',
		expected_monthly_salary_percentage_range: 'Expected Monthly Salary Percentage Range',
		summary: 'Summary',
	};

	fieldsMapArabic = {
		first_name: 'الإسم الأوّل',
		last_name: 'الإسم الأخير',
		email: 'البريد الإلكتروني',
		mobile_number: 'رقم الجوّال',
		job_title: 'العنوان الوظيفي',
		sector_experience: 'الخبرة في القطاع',
		current_country_of_residence: 'بلد الإقامة الحالي',
		current_city_of_residence: 'مدينة الإقامة الحالية',
		gender: 'الجنس',
		profile_picture: 'الصورة الشخصية',
		cvs: 'السيرة الذاتية',
		date_of_birth: 'تاريخ الميلاد',
		nationality: 'الجنسية',
		highest_education: 'أعلى مستوى تعليمي',
		certificates: 'الشهادات',
		years_of_experience: 'عدد سنوات الخبرة',
		last_month_salary: 'راتب الشهر الماضي',
		expected_monthly_salary: 'الراتب الشهري المتوقع',
		availability: 'التوافر',
		visa_status: 'حالة التأشيرة',
		visa_expiry_date: 'تاريخ انتهاء التأشيرة / اختياري',
		expected_monthly_salary_percentage_range: 'نسبة نطاق الراتب الشهري المتوقع',
		summary: 'الملخص',
	};

	agencyCandidateFieldsMapEnglish = {
		first_name: 'First Name',
		last_name: 'Last Name',
		email: 'Email',
		mobile_number: 'Mobile Number',
		job_title: 'Job Title',
		gender: 'Gender',
		cv_link: 'Cv',
		nationality: 'Nationality',
		highest_education: 'Highest Education',
		years_of_experience: 'Years of Experience',
		job_post: 'Job Post',
		profile_picture: 'Profile Picture / Optional',
	};

	agencyCandidateFieldsMapArabic = {
		first_name: 'الإسم الأوّل',
		last_name: 'الإسم الأخير',
		email: 'البريد الإلكتروني',
		mobile_number: 'رقم الجوّال',
		job_title: 'العنوان الوظيفي',
		gender: 'الجنس',
		cv_link: 'السيرة الذاتية',
		nationality: 'الجنسية',
		highest_education: 'أعلى مستوى تعليمي',
		years_of_experience: 'عدد سنوات الخبرة',
		job_post: 'الوظيفة',
		profile_picture: 'الصورة الشخصية',
	};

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

	getSharedJobs(params = {}): Observable<ElasticResponse> {
		return this.http
			.get<ElasticResponse>(apiPaths.agency.sharedJobs, { params })
			.pipe(
				map((data: ElasticResponse) => {
					if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
						data.hits?.hits?.forEach((hit: Hit) => {
							translateDropDownField(hit._source?.job_post.extra_details.job_country);
							if (hit._source?.job_post?.extra_details?.job_city?.length) {
								hit._source?.job_post.extra_details.job_city.forEach((jobCity: JobCity) => {
									translateDropDownField(jobCity);
								});
							}
						});
					}
					return data;
				}),
			);
	}

	applyToJob(candidateData: CandidateData, agencyCandidateProtectedWorkFlow = false): Observable<any> {
		return this.http
			.post(
				!agencyCandidateProtectedWorkFlow ? apiPaths.agency.applyToJob : apiPaths.agency.addCandidate,
				candidateData,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getUploadedApplicationsToJobPost(params: {}): Observable<ElasticResponse> {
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

	getBulkCvTemplate(agencyCandidateProtectedWorkFlow = false): Observable<any> {
		return this.http
			.get(
				!agencyCandidateProtectedWorkFlow
					? apiPaths.agency.bulkCvsTemplate
					: apiPaths.agency.bulkCandidateTemplate,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	validateBulkCvs(agencyCandidateProtectedWorkFlow = false, cvs: any): Observable<any> {
		return this.http.patch(
			!agencyCandidateProtectedWorkFlow ? apiPaths.agency.validateBulkCvs : apiPaths.agency.validateBulkCandidate,
			cvs,
			{
				params: new HttpParams().append(SUPPRESS_ERRORS_FLAG, 'true'),
			},
		);
	}

	validateCvsFile(agencyCandidateProtectedWorkFlow = false, file: File, jobPostId: string): Observable<boolean> {
		const wb = new Excel.Workbook();
		const reader = new FileReader();
		const subject = new Subject<boolean>();
		reader.readAsArrayBuffer(file);
		reader.onload = () => {
			const buffer = reader.result;
			if (buffer) {
				const rows: BulkCVObject[] = [];
				wb.xlsx.load(buffer as any).then(workbook => {
					const sheet = workbook.getWorksheet(
						!agencyCandidateProtectedWorkFlow ? BULK_UPLOAD_SHEET_NAME : BULK_CANDIDATE_UPLOAD_SHEET_NAME,
					);
					if (sheet) {
						const firstRow = sheet.getRow(1);
						sheet.eachRow((row, index) => {
							if (index > 1) {
								rows.push(this.parseRow(agencyCandidateProtectedWorkFlow, firstRow, row, jobPostId));
							}
						});
					}
					if (rows.length) {
						this.validateBulkCvs(agencyCandidateProtectedWorkFlow, rows).subscribe(
							() => {
								subject.next(false);
								this.toastService.show(
									this.translateService.instant(
										'agency.bulk_upload_completed_successfully_check_your_email_for_detailed_report',
									),
									{ classname: 'bg-success text-light' },
								);
								this.toastService.show(
									this.translateService.instant(
										'agency.please_note_that_it_may_take_a_few_moments_for_the_candidate_data_and_the_total_number_of_uploaded_profiles',
									),
									{ classname: 'bg-success text-light' },
								);
							},
							(error: any) => {
								this.showErrorsListPopup(error);
								subject.next(false);
							},
						);
					}
					if (!sheet) {
						this.toastService.show(this.translateService.instant('man_power_plan.wrong_cv_template'), {
							classname: 'bg-danger text-light',
						});
					}
				});
			}
		};
		return subject.asObservable();
	}

	parseRow(agencyCandidateProtectedWorkFlow = false, firstRow: Excel.Row, row: Excel.Row, jobPostId: string): any {
		const newRow = {};

		const currentLanguage = this.currentUserService.getCurrentLanguage();
		const isArabic = currentLanguage === 'ar';
		const fields = agencyCandidateProtectedWorkFlow
			? isArabic
				? this.agencyCandidateFieldsMapArabic
				: this.agencyCandidateFieldsMapEnglish
			: isArabic
			? this.fieldsMapArabic
			: this.fieldsMap;

		Object.keys(fields).map(key => {
			newRow[key] = this.getCellValue(firstRow, row, fields[key])?.text || undefined;
			if (key === 'job_post') {
				newRow[key] = jobPostId;
			} else if (key === 'cvs' || key === 'certificates') {
				newRow[key] = newRow[key]?.split(',');
			} else if (key === 'date_of_birth' || key === 'availability' || key === 'visa_expiry_date') {
				const value = this.getCellValue(firstRow, row, fields[key])?.value || undefined;
				newRow[key] = value ? yearMonthDay(generateDateObject(value)) : undefined;
			}
		});
		return newRow;
	}

	getCellValue(firstRow: Excel.Row, row: Excel.Row, field: string): any {
		return this.getColumnIndex(field, firstRow) > -1
			? row.getCell(this.getColumnIndex(field, firstRow))
			: undefined;
	}

	getColumnIndex(key: string, firstRow: Excel.Row): number {
		let columnIndex = -1;
		firstRow.eachCell((cell, columnNumber) => {
			if (cell.value === key) {
				columnIndex = columnNumber;
			}
		});
		return columnIndex;
	}

	showErrorsListPopup(errorResponse: ErrorResponse): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		const errorsMap = {};
		const errors = errorResponse.error?.errors || [errorResponse?.error?.error] || [];
		errors.forEach((error: any) => {
			let message = error?.msg || error || '';
			const numberMatch = message.match(/^\d+|\d+\b|\d+(?=\w)/g);
			const rowNumber = numberMatch ? +numberMatch[numberMatch.length - 1] : 0;
			const regularExpression = new RegExp(`at row: ` + rowNumber.toString());
			if (rowNumber) {
				message = message.replace(regularExpression, '');
			}
			if (errorsMap[rowNumber]) {
				errorsMap[rowNumber] += `<span class="fs-14 font-weight-normal px-4 text-danger">${message}</span>`;
			} else {
				errorsMap[
					rowNumber
				] = `<div class="d-flex flex-column align-items-start mb-3">${this.translateService.instant(
					'others.row',
				)} ${rowNumber}: <span class="fs-14 font-weight-normal px-4 text-danger">${message}</span>`;
			}
		});
		modal.componentInstance.body = `<div> ${Object.values(errorsMap).reduce((acc: string, errorMsg) => {
			return acc + errorMsg + '</div>';
		}, '')} </div>`;

		modal.componentInstance.header = this.translateService.instant('others.validation_errors');
		modal.componentInstance.type = MODAL_TYPES.ERROR;
	}

	getDocuments(data: { id: string; params: any }): Observable<PaginatedAgencyDocument> {
		return this.http.get(apiPaths.agency.documents.getAll.replace('{id}', data.id), {
			params: data.params,
		}) as Observable<PaginatedAgencyDocument>;
	}

	createDocument(document: AgencyDocument): Observable<AgencyDocument> {
		return this.http.post(apiPaths.agency.documents.create, document) as Observable<AgencyDocument>;
	}

	updateDocument(id: string, document: AgencyDocument): Observable<AgencyDocument> {
		return this.http.put(
			apiPaths.agency.documents.update.replace('{id}', id),
			document,
		) as Observable<AgencyDocument>;
	}

	deleteDocument(agencyId: string, id: string): Observable<AgencyDocument> {
		return this.http.delete(
			apiPaths.agency.documents.delete.replace('{id}', id).replace('{agency_id}', agencyId),
		) as Observable<AgencyDocument>;
	}

	agencyCandidateAction(candidateId: string, accept: boolean, reason?: string): Observable<AgencyCandidate> {
		return this.http.put<AgencyCandidate>(
			apiPaths.agency.agencyCandidateAction
				.replace('{id}', candidateId)
				.replace('{action}', accept ? 'accept' : 'reject'),
			{ reason },
		);
	}

	deleteAgencyCandidate(candidateId: string): Observable<AgencyCandidates> {
		return this.http.delete<AgencyCandidates>(apiPaths.agency.deleteCandidate.replace('{id}', candidateId));
	}

	getAgencyCandidates(jobId: string, params: any): Observable<AgencyCandidates> {
		return this.http.get<AgencyCandidates>(apiPaths.agency.getAgencyCandidates.replace('{id}', jobId), { params });
	}

	convertAgencyCandidate(candidateId: string, body: CandidateData): Observable<AgencyCandidate> {
		return this.http.put<AgencyCandidate>(
			apiPaths.agency.convertAgencyCandidate.replace('{id}', candidateId),
			body,
		);
	}

	getAgencyCandidate(candidateId: string): Observable<AgencyCandidate> {
		return this.http.get<AgencyCandidate>(apiPaths.agency.getAgencyCandidate.replace('{id}', candidateId));
	}

	getParams(params: Params): { jobId: string; jobTitle: string } | undefined {
		if (params.jobId && params.jobTitle) {
			return { jobId: params.jobId, jobTitle: params.jobTitle };
		}
		return undefined;
	}
	openApplyToJobModal({ jobId, isAdmin = false }: { jobId?: string; isAdmin?: boolean }): Promise<any> {
		const modalReference = this.modalService.open(UploadCvSubmitComponent, { size: 'xl' });
		modalReference.componentInstance.formValue = {};
		modalReference.componentInstance.isAgency = true;
		modalReference.componentInstance.websiteSettings = this.websiteSettings;
		if (isAdmin) {
			modalReference.result.then(
				formData => {
					const candidateCvData = {
						jobseeker: formData,
						job_post: jobId,
					};
					this.talentAcquisitionService.uploadCandidateCV(candidateCvData).subscribe(() => {
						this.toastService.show(
							this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'),
							{
								classname: 'bg-success text-light',
							},
						);
					});
				},
				() => {},
			);
		} else {
			modalReference.componentInstance.jobPostId = jobId;
		}
		return modalReference.result;
	}
	modalApiSuccessMessage(data: {
		message: string;
		isSubmitButtonDisabled: boolean;
		modalInstance: NgbActiveModal;
	}): void {
		data.isSubmitButtonDisabled = false;
		this.toastService.show(this.translateService.instant(data.message), {
			classname: 'bg-success text-light',
		});
		data.modalInstance.close(true);
	}
}
