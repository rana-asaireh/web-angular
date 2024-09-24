import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { AuditLog, AuditLogList } from '@shared/models/audit-log.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class AuditLogService {
	constructor(private http: HttpClient) {}

	getModules(): Observable<string[]> {
		return this.http.get<string[]>(apiPaths.auditLog.getModules);
	}

	getLogsList(query: { [param: string]: string | number } = {}): Observable<AuditLogList> {
		return this.http.get<AuditLogList>(apiPaths.auditLog.getAll, { params: query });
	}

	getLogById(id: string): Observable<AuditLog> {
		return this.http.get<AuditLog>(apiPaths.auditLog.getById.replace('{id}', id));
	}
}
