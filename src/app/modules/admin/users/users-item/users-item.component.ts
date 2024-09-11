import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { User, Role } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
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
		private router: Router,
		private currentUserService: CurrentUserService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.getProfileImage();
		this.formatOrgStructures();
		this.formatRoles();
		this.isSiteManager = this.currentUserService.isSiteManager();
	}

	formatRoles(): void {
		this.formattedRoles = this.user?.roles?.map((role: Role) => {
			return {
				label: role.fixed ? role.translations?.[this.currentLang]?.name || role.name : role.name,
				_id: role._id,
				icon: 'ri-question-fill',
				isClickable: !role.fixed,
				isShowIcon: role.fixed && role.translations?.[this.currentLang]?.description,
			};
		}) as ChipsTagsList;
	}

	formatOrgStructures(): void {
		this.formattedOrgStructures = this.user?.admin_org_structures?.map((orgStructures: OrgStructure) => {
			return {
				label: this.getFieldTranslation.transform(orgStructures),
				isClickable: false,
			};
		}) as ChipsTagsList;
	}

	showFixedRoleDescription($event: any): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.header = 'settings.role_description';
		modal.componentInstance.isSubmitButtonShown = false;
		modal.componentInstance.body = this.user.roles.find((role: Role) => role._id === $event._id)?.translations?.[
			this.currentLang
		]?.description;
		modal.result.then(
			() => {},
			() => {},
		);
	}

	viewRole($event: any): void {
		const selectedRole = this.user.roles.find((role: Role) => role._id === $event._id);
		if (selectedRole && !selectedRole.fixed) {
			this.modalService.dismissAll();
			this.router.navigateByUrl(`/admin/roles/view/${$event._id}`);
		}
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
