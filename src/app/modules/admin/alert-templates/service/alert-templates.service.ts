import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { AlertTemplate, AlertTemplatesResponse, AlertTemplateGroup, CustomEmail } from '@shared/models/templates';
import { CUSTOM_EMAIL_ACTION } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Option } from '@shared/models/dynamic-input.model';

@Injectable({
	providedIn: 'root',
})
export class AlertTemplatesService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	getAll(params: { pre_defined: boolean }): Observable<AlertTemplateGroup> {
		return this.http.get<AlertTemplateGroup>(apiPaths.admin.alertTemplates.getAll, { params });
	}

	getItem(id: string | null): Observable<AlertTemplate> {
		return this.http.get<AlertTemplate>(apiPaths.admin.alertTemplates.getItem.replace('{id}', id as string));
	}

	getItemByName(name: string | null): Observable<AlertTemplatesResponse> {
		return this.http.get<AlertTemplatesResponse>(apiPaths.admin.alertTemplates.getItemByName, {
			params: { name: name || '', pre_defined: true },
		});
	}

	resetAllEmailTemplates(): Observable<AlertTemplate[]> {
		return this.http.put<AlertTemplate[]>(apiPaths.admin.alertTemplates.resetAllEmailTemplates, {});
	}

	resetEmailTemplate(email: string): Observable<AlertTemplate> {
		return this.http.put<AlertTemplate>(
			apiPaths.admin.alertTemplates.resetEmailTemplate.replace('{id}', email),
			{},
		);
	}

	updateEmailTemplate(emailTemplateData: AlertTemplate): Observable<AlertTemplate> {
		return this.http.put<AlertTemplate>(
			apiPaths.admin.alertTemplates.update.replace('{id}', emailTemplateData._id as string),
			emailTemplateData,
		);
	}

	updateNotificationTemplate(emailTemplateData: AlertTemplate): Observable<AlertTemplate> {
		return this.http.put<AlertTemplate>(
			apiPaths.admin.alertTemplates.updateNotification.replace('{id}', emailTemplateData._id),
			emailTemplateData,
		);
	}

	createEmailTemplate(emailTemplateData: AlertTemplate): Observable<AlertTemplate> {
		return this.http.post<AlertTemplate>(apiPaths.admin.alertTemplates.create, emailTemplateData);
	}

	getCustomEmails(): Observable<AlertTemplatesResponse> {
		return this.http.get<AlertTemplatesResponse>(apiPaths.admin.alertTemplates.search, {
			params: { limit: 1000, pre_defined: false },
		});
	}

	deleteCustomEmail(emailData: { id: string; _restore: boolean }): Observable<AlertTemplatesResponse> {
		return this.http.delete<AlertTemplatesResponse>(
			apiPaths.admin.alertTemplates.delete.replace('{id}', emailData.id),
			{
				params: emailData,
			},
		);
	}

	initializeEmailActionsOptions({
		selectedActions,
		customEmails,
	}: {
		selectedActions: Map<number, string>;
		customEmails: CustomEmail[];
	}): Option[] {
		let counter = 0;
		const currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		return Object.entries(CUSTOM_EMAIL_ACTION).map(action => {
			const [emailActionId, emailAction] = action;
			const isSelectedAction = this.checkIfActionSelected({
				emailActionId,
				selectedActions,
				customEmails,
				counter,
			});
			counter = isSelectedAction ? counter++ : counter;
			return {
				_id: emailActionId,
				option: emailAction?.translations[currentUserLanguage],
				disabled: isSelectedAction,
			};
		});
	}

	checkIfActionSelected({
		emailActionId,
		selectedActions,
		customEmails,
		counter,
	}: {
		emailActionId: string;
		selectedActions: Map<number, string>;
		customEmails: CustomEmail[];
		counter: number;
	}): boolean {
		return customEmails.some(email => {
			if (emailActionId === email.action) {
				selectedActions.set(counter++, emailActionId);
				return true;
			}
			return false;
		});
	}
}
