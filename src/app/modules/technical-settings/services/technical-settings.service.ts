import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { UsersEmailsData } from '@shared/models/system-users.model';
import { TechnicalSettings } from '@shared/models/technical-settings';
import { ExportableField, ExportableFieldsList } from '@shared/models/exportable-fields.model';

@Injectable({
	providedIn: 'root',
})
export class TechnicalSettingsService {
	constructor(private http: HttpClient) {}

	setTechnicalSettings(data: any): Observable<any> {
		return this.http.patch(apiPaths.technical_settings.technicalSettings, data).pipe(
			map((response: any) => {
				return response;
			}),
		);
	}

	getSystemUsersEmails(term?: string): Observable<UsersEmailsData> {
		return this.http
			.get<UsersEmailsData>(apiPaths.technical_settings.UsersEmailsList + '?email=' + (term || ''))
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	renewSystemRemainingDays({
		system_remaining_days,
	}: {
		system_remaining_days: number;
	}): Observable<TechnicalSettings> {
		return this.http.patch(apiPaths.technical_settings.systemRemainingDays, { system_remaining_days }).pipe(
			map((data: any) => {
				return data as TechnicalSettings;
			}),
		);
	}

	getJobFieldsTemplate({
		type,
		status,
		limit,
	}: {
		type: string;
		status: string;
		limit: number;
	}): Observable<ExportableFieldsList> {
		return this.http.get<ExportableFieldsList>(apiPaths.technical_settings.jobFieldsTemplate.getAll, {
			params: { type, status, limit },
		});
	}

	updateJobFieldsTemplate({
		includedList,
		excludedList,
	}: {
		includedList: ExportableField[];
		excludedList: ExportableField[];
	}): Observable<ExportableFieldsList> {
		return this.http.put<ExportableFieldsList>(apiPaths.technical_settings.jobFieldsTemplate.updateJobTemplate, {
			includedList,
			excludedList,
		});
	}

	getListOfIncludedAndExcludedJobFieldsTemplate({ type }: { type: string }): Observable<any> {
		return this.http
			.get<any>(apiPaths.technical_settings.jobFieldsTemplate.getListOfIncludedAndExcludedFields, {
				params: { type },
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
