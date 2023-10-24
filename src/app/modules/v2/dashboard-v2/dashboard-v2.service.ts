import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DashboardModalComponent } from './components/shared-analytics/dashboard-modal/dashboard-modal.component';
import { Observable, Subject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class DashboardV2Service {
	constructor(private modalReference: NgbModal, private http: HttpClient) {}
	allData?: any;
	allDataObservable$ = new Subject();
	openJobApplicationsModal(title: string): NgbModalRef {
		const modal = this.modalReference.open(DashboardModalComponent, { size: 'xl', centered: true });
		modal.componentInstance.title = title;

		modal.componentInstance.searchLabel = 'dashboard.search_by_email';
		modal.componentInstance.columns = [
			{
				header: 'dashboard.ref_number',
				key: 'ref_number',
			},
			{
				header: 'dashboard.candidate_name_v2',
				key: 'candidate_name',
			},
			{
				header: 'dashboard.candidate_email',
				key: 'candidate_email',
			},
			{
				header: 'dashboard.years_of_experience',
				key: 'years_of_experience',
			},
			{
				header: 'dashboard.nationality',
				key: 'nationality',
			},
			{
				header: 'dashboard.gender',
				key: 'gender',
			},
			{
				header: 'dashboard.age',
				key: 'age',
			},
			{
				header: 'dashboard.phone_number',
				key: 'mobile_number',
			},
			{
				header: 'dashboard.highest_education',
				key: 'highest_education',
			},
			{
				header: 'dashboard.job_title',
				key: 'job_title',
			},
			{
				header: 'dashboard.candidate_profile',
				key: 'candidate_profile',
			},
		];
		modal.componentInstance.rows = [1, 2, 3, 4, 5].map(() => {
			return {
				ref_number: 'mz',
				candidate_name: 'efwfwef',
				candidate_email: 'mz@gmail.com',
				years_of_experience: 23,
				nationality: 'test',
				gender: 'male',
				age: 23,
				mobile_number: '059433534',
				highest_education: 'bla',
				job_title: 'bla',
				candidate_profile: {
					isButton: true,
					type: 'btn-outline-dark',
					icon: 'ri-eye-fill',
					clicked: () => {
						window.open(`/admin/talent-acquisition/candidate-search/profile/123`);
					},
				},
			};
		});
		modal.componentInstance.loading = false;
		return modal;
	}

	//event: { id: string; input?: Input }
	exportToExcel(data: {
		path: string;
		params: { [key: string]: string | number };
		dashboardFilterQueryString: string;
	}): Observable<any> {
		return this.http.get<any>(`${data.path}?${data.dashboardFilterQueryString}`, { params: data.params });
	}

	prepareApi = {
		call: () => {
			this.templateApi(apiPaths.dashboard.getJobPostData);
			this.templateApi(apiPaths.dashboard.getJobApplicationData);
			this.templateApi(
				apiPaths.dashboard.jobVsApplications,
				{ year: '2023', time_frame: 'yearly' },
				'jobs_vs_applications',
			);
			this.templateApi(apiPaths.dashboard.TotalKeywordSearch);
			// this.templateApi(apiPaths.dashboard.jobsByCountry,{jobs_by_country_from:"2023",jobs_by_country_to:"2023"},'hello')
			this.templateApi(apiPaths.dashboard.lastActivities, { activity_days_limit: '1' }, 'latest_activities');
			this.templateApi(apiPaths.dashboard.currentHiringStatus, undefined, 'current_hiring_status');
			this.templateApi(apiPaths.dashboard.funnelAnalytics, undefined, 'funnel_analytics');
			this.templateApi(apiPaths.dashboard.recruitmentPath, undefined, 'recruitment_process');
			this.templateApi(apiPaths.dashboard.jobPostSearch, undefined, 'job_post_search');
		},
	};

	templateApi(url: string, params?: { [key: string]: string }, wantedKey?: string): void {
		this.http.get(url, { params }).subscribe(data => {
			if (wantedKey) {
				console.log(wantedKey);
				this.allData = { ...this.allData, [wantedKey]: data };
				console.log(this.allData);
			} else {
				this.allData = { ...this.allData, ...data };
				console.log(this.allData);
			}
			this.allDataObservable$.next(this.allData);
		});
	}
}
