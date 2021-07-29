import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CopyJobPostModalComponent } from './copy-job-post-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';

@Injectable({
	providedIn: 'root',
})
export class CopyJobPostService {
	constructor(
		private http: HttpClient,
		private modalService: NgbModal,
		private translate: TranslateService,
		private toastService: ToastService,
	) {}

	copyJobPostAction(id = ''): void {
		const copyJobPost = this.modalService.open(CopyJobPostModalComponent, { centered: true });
		copyJobPost.result.then((data: any) => {
			this.copyJobPost(id, data).subscribe(() => {
				this.toastService.show(this.translate.instant('man_power_plan.copy_job_success'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		}, () => {});
	}

	copyJobPost(id = '', params = {}): Observable<any> {
		return this.http.post(apiPaths.admin.jobPosting.copy.replace('{id}', id), params);
	}
}
