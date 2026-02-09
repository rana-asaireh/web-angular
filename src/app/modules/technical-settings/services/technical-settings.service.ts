import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { UsersEmailsData } from '@shared/models/system-users.model';
import { TechnicalSettings } from '@shared/models/technical-settings';
import { ExportableField, IncludedExecludedFieldsList } from '@shared/models/exportable-fields.model';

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

	getSystemUsersEmails(params?: { exclude_switched_users?: boolean; term?: string }): Observable<UsersEmailsData> {
		return this.http
			.get<UsersEmailsData>(apiPaths.technical_settings.UsersEmailsList, {
				params: { include_deleted: false, ...params },
			})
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

	getFieldsTemplate({
		type,
		status,
		limit,
	}: {
		type: string;
		status: string;
		limit: number;
	}): Observable<IncludedExecludedFieldsList> {
		return this.http.get<IncludedExecludedFieldsList>(apiPaths.technical_settings.jobFieldsTemplate.getAll, {
			params: { type, status, limit },
		});
	}

	updateFieldsTemplate({
		includedList,
		excludedList,
		disabledList,
	}: {
		includedList: ExportableField[];
		excludedList: ExportableField[];
		disabledList?: ExportableField[];
	}): Observable<IncludedExecludedFieldsList> {
		return this.http.put<IncludedExecludedFieldsList>(
			apiPaths.technical_settings.jobFieldsTemplate.updateJobTemplate,
			{
				includedList,
				excludedList,
				disabledList,
			},
		);
	}

	getListOfIncludedAndExcludedFieldsTemplate({ type }: { type: string }): Observable<{ [key: string]: boolean }> {
		return this.http
			.get<{ [key: string]: boolean }>(
				apiPaths.technical_settings.jobFieldsTemplate.getListOfIncludedAndExcludedFields,
				{
					params: { type },
				},
			)
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	getListOfDisabledFields({ type }: { type: string }): Observable<{ [key: string]: boolean }> {
		return this.http
			.get<{ [key: string]: boolean }>(apiPaths.technical_settings.jobFieldsTemplate.getListOfDisabledFields, {
				params: { type },
			})
			.pipe(
				map(data => {
					return data;
				}),
			);
	}

	regeneratePowerBiApiKey(): Observable<{ key: string }> {
		return this.http.post<{ key: string }>(apiPaths.technical_settings.regeneratePowerBiApiKey, {});
	}

	changeUserEmail({ body }: { body: { email: string; new_email: string } }): Observable<{}> {
		return this.http.post(apiPaths.technicalSupport.changeUserEmail, body);
	}

	setTemporaryUserPassword({ body }: { body: { email: string; password: string } }): Observable<{}> {
		return this.http.post(apiPaths.technicalSupport.setTemporaryPassword, body);
	}

	getModules(): Observable<string[]> {
		return this.http.get<string[]>(apiPaths.technicalSupport.getModules);
	}

	getModulesIds({
		model,
		term = '',
	}: {
		model: string;
		term?: string;
	}): Observable<{ docs: { _id: string; name: string }[] }> {
		return this.http.get<{ docs: { _id: string; name: string }[] }>(
			apiPaths.technicalSupport.getModuleIds.replace('{id}', model),
			{
				params: { term },
			},
		);
	}

	verifyCurrentUserPassword({ password }: { password: string }): Observable<{ valid: boolean }> {
		return this.http.post<{ valid: boolean }>(apiPaths.technicalSupport.verifyCurrentUserPassword, { password });
	}

	deleteIdsFromModule({ model, ids, password }: { model: string; ids: string[]; password: string }): Observable<{}> {
		return this.http.delete(apiPaths.technicalSupport.deleteIdsFromModule.replace('{id}', model), {
			body: { ids, password },
		});
	}
}
