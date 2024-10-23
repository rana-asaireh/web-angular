import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { User } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { OrgStructure } from '@shared/models/org-structure';
import { ChipsTagsList } from '@shared/models/chips-tags-list-modal-model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Component({
	selector: 'hyr-users-item',
	templateUrl: './users-item.component.html',
	styleUrls: ['./users-item.component.scss'],
})
export class UserItemComponent implements OnInit {
	@Input() user!: User;
	@Input() canCreate = false;
	@Input() canEdit = false;
	@Input() canDelete = false;
	@Input() currentLang!: string;
	@Input() isGrantedUsersListType = false;
	@Output() deleteModal = new EventEmitter<any>();
	@Output() openUserModal = new EventEmitter<any>();
	profileImage: SafeUrl | undefined = undefined;
	profileImageError = false;
	formattedRoles!: ChipsTagsList;
	formattedOrgStructures!: ChipsTagsList;
	isSiteManager = false;

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		public paginationService: PaginationService,
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private currentUserService: CurrentUserService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.getProfileImage();
		this.formatOrgStructures();
		this.isSiteManager = this.currentUserService.isSiteManager();
	}

	formatOrgStructures(): void {
		this.formattedOrgStructures = this.user?.admin_org_structures?.map((orgStructures: OrgStructure) => {
			return {
				label: this.getFieldTranslation.transform(orgStructures),
				isClickable: false,
			};
		}) as ChipsTagsList;
	}

	getProfileImage(): void {
		if (this.user.profile_picture) {
			this.filesService.getFile(this.user.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
