import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPostImportModalComponent } from './job-post-import-modal/job-post-import-modal.component';
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { downloadFile } from '@shared/utilities/download-file';
import { JobPostListService } from '../job-post-list.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { OrgStructeSelectionModalComponent } from '@shared/components/orgstructe-selection/orgstructe-selection-modal.component';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-job-post-import',
	templateUrl: './job-post-import.component.html',
	styleUrls: ['./job-post-import.component.scss'],
})
export class JobPostImportComponent implements OnInit {
	@Output() importedJobs = new EventEmitter();
	canImport = false;

	constructor(
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.canImport = this.currentUserService.hasPermission(ADMIN_ROLES.JOP_POSTS_BULK_IMPORT);
	}

	downloadBulkJobPostTemplate(): void {
		this.modalService.open(OrgStructeSelectionModalComponent, { centered: true }).result.then(
			selectedOrgStructId => {
				this.jobPostListService
					.getBulkJobPostTemplate({ org_structure: selectedOrgStructId })
					.subscribe((fileData: { file_key: string }) => {
						downloadFile(
							apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileData.file_key)),
							fileData.file_key,
						);
					});
			},
			() => {},
		);
	}

	openJobPostImportModal(): void {
		this.modalService.open(JobPostImportModalComponent, { centered: true }).result.then(
			() => {
				setTimeout(() => {
					this.importedJobs.emit();
					// TODO: replace using timeout here to ensure syncing db with elasticsearch
				}, 500);
			},
			() => {},
		);
	}
}
