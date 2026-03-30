import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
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
export class ApplicationDocumentsListComponent implements OnInit {
	@Input() documents?: ApplicantDocument[] = [];
	@Input() isDeleteDocumentsAllowed?: boolean = false;
	@Output() deleteDocument = new EventEmitter();
	USER_TYPES = USER_TYPES;
	currentUserId = '';
	isSuperAdmin = false;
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

	ngOnInit(): void {
		this.currentUserId = this.currentUserService.getUserId();
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
	}
}
