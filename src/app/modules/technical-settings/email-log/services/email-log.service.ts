import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { EmailLog, EmailLogList } from '../models/email-log-list.model';
import { Observable } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';

@Injectable({
	providedIn: 'root',
})
export class EmailLogService {
	constructor(private http: HttpClient, private modalService: NgbModal) {}

	getEmailLogs(query: { [param: string]: string | number | boolean } = {}): Observable<EmailLogList> {
		return this.http.get<EmailLogList>(apiPaths.emailLog.getAll, { params: query });
	}

	getEmailLogById({ id }: { id: string }): Observable<EmailLog> {
		return this.http.get<EmailLog>(apiPaths.emailLog.getById.replace('{id}', id));
	}

	exportLogsToExcel(query: { [param: string]: string | number | boolean } = {}): Observable<Blob> {
		return this.http.get(apiPaths.emailLog.exportExcel, {
			responseType: 'blob',
			params: query,
		});
	}

	openLogDetailsModal({ emailLog }: { emailLog: EmailLog }): void {
		const modal = this.modalService.open(ModalComponent, { size: 'xl' });
		modal.componentInstance.header = emailLog.subject;
		modal.componentInstance.body = emailLog.template;
		modal.componentInstance.isSubmitButtonShown = false;
	}
}
