import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ElasticResponse } from '@shared/models/elastic.model';
import { NoticePeriod } from '@shared/models/notice-period.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class NoticePeriodsService {
	constructor(private http: HttpClient) {}

	getList(): Observable<ElasticResponse> {
		return this.http.get<ElasticResponse>(apiPaths.admin.dropdownValues.noticePeriods.list);
	}

	getById(id: string): Observable<NoticePeriod> {
		return this.http.get<NoticePeriod>(apiPaths.admin.dropdownValues.noticePeriods.get.replace('{id}', id));
	}

	create(noticePeriod: NoticePeriod): Observable<NoticePeriod> {
		return this.http.post<NoticePeriod>(apiPaths.admin.dropdownValues.noticePeriods.create, noticePeriod);
	}

	update(noticePeriod: NoticePeriod): Observable<NoticePeriod> {
		return this.http.put<NoticePeriod>(
			apiPaths.admin.dropdownValues.noticePeriods.update.replace('{id}', noticePeriod._id),
			noticePeriod,
		);
	}

	delete(id: string): Observable<NoticePeriod> {
		return this.http.delete<NoticePeriod>(apiPaths.admin.dropdownValues.noticePeriods.delete.replace('{id}', id));
	}
}
