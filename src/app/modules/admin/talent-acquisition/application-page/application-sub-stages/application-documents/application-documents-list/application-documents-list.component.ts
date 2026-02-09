import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ApplicantDocument } from '@shared/models/applicant';
import { USER_TYPES } from '@shared/constants/users';
import { FilesService } from '@shared/services/files.service';
import { STATUS } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-application-documents-list',
	templateUrl: './application-documents-list.component.html',
	styleUrls: ['./application-documents-list.component.scss'],
})
export class ApplicationDocumentsListComponent implements OnChanges {
	@Input() documents?: ApplicantDocument[] = [];
	@Input() applicationId?: string;
	@Input() isDeleteDocumentsAllowed?: boolean = false;
	@Output() deleteDocument = new EventEmitter();
	USER_TYPES = USER_TYPES;
	encodeURIComponent = encodeURIComponent;
	statusMap: {} = {
		[STATUS.ACCEPTED]: { label: 'talent_acquisition.accepted', class: 'text-success' },
		[STATUS.REJECTED]: { label: 'talent_acquisition.rejected', class: 'text-danger' },
		[STATUS.COMPLETED]: { label: 'talent_acquisition.completed', class: 'text-success' },
		[STATUS.PENDING]: { label: 'talent_acquisition.pending', class: 'text-warning' },
	};

	constructor(
		public filesService: FilesService,
		public currentUserService: CurrentUserService,
		public talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.documents) {
			this.calculateCanDelete();
		}
	}

	private calculateCanDelete(): void {
		const currentUserId = this.currentUserService.getUserId();
		const isSuperAdmin = this.currentUserService.isSuperAdmin();

		this.documents?.forEach(document => {
			document.canDelete =
				this.isDeleteDocumentsAllowed &&
				document?.is_deletable &&
				(isSuperAdmin || currentUserId === document.created_by._id);
		});
	}
}
