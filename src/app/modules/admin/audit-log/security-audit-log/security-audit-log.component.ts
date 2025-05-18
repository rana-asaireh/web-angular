import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DEFAULT_DATE_TIME_FORMAT } from '@shared/constants/general';
import { AuditLog } from '@shared/models/audit-log.model';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';

@Component({
	selector: 'hyr-security-audit-log',
	templateUrl: './security-audit-log.component.html',
	styleUrls: ['./security-audit-log.component.scss'],
})
export class SecurityAuditLogComponent {
	columns = [
		{
			title: 'audit_log.date_and_time',
			value: ({ created_at }: AuditLog) =>
				created_at ? this.localizedDatePipe.transform(created_at, DEFAULT_DATE_TIME_FORMAT) : '',
		},
		{
			title: 'audit_log.email_user',
			value: ({ user }: AuditLog) => user?.email,
		},
		{
			title: 'audit_log.action_type',
			value: ({ operation }: AuditLog) => this.translateService.instant(`audit_log.${operation}`),
		},
		{
			title: 'audit_log.addres_ip',
			value: ({ ip }: AuditLog) => ip,
		},
		{
			title: 'audit_log.login_count',
			value: ({ changes, user }: AuditLog) => changes?.after?.login_count || user?.login_count,
		},
		{
			title: 'audit_log.last_login_date',
			value: ({ changes, user }: AuditLog) => {
				const lastLoginDate = (changes?.after?.last_login_date as string) || user?.last_login_date;
				if (lastLoginDate) {
					return this.localizedDatePipe.transform(lastLoginDate, DEFAULT_DATE_TIME_FORMAT);
				}
				return '';
			},
		},
		{
			title: 'audit_log.mfa_status',
			value: ({ changes, user }: AuditLog) => {
				const mfaEnabled =
					changes?.after?.multi_factor_authentication_enabled ?? user?.multi_factor_authentication_enabled;
				return this.translateService.instant(`others.${mfaEnabled ? 'enabled' : 'disabled'}`);
			},
		},
		{
			title: 'audit_log.changes_summary',
			value: ({ summary }: AuditLog) => (summary ? this.translateService.instant(`audit_log.${summary}`) : ''),
		},
	];

	constructor(private localizedDatePipe: LocalizedDatePipe, private translateService: TranslateService) {}
}
