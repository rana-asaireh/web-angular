import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { EmailLogList } from '../models/email-log-list.model';
import { EmailLog } from '../models/email-log.model';
import { Observable } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EmailLogDetailsModalComponent } from '../components/email-log-details-modal/email-log-details-modal.component';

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
		const modal = this.modalService.open(EmailLogDetailsModalComponent, { size: 'xl' });
		modal.componentInstance.id = emailLog._id;
	}
}
